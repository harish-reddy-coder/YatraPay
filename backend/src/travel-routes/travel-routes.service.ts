import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TravelRoute, User } from '../entities';
import { RouteMatchingService } from '../services/route-matching.service';

export class CreateTravelRouteDto {
  fromLocation: string;
  toLocation: string;
  fromCoordinates: { lat: number; lng: number };
  toCoordinates: { lat: number; lng: number };
  routePolyline: any; // GeoJSON LineString
  departureTime: Date;
  estimatedArrivalTime: Date;
  travelMode: string;
  vehicleNumber?: string;
  ticketDocumentUrl?: string;
  maxParcelsAllowed?: number;
}

@Injectable()
export class TravelRoutesService {
  private readonly logger = new Logger(TravelRoutesService.name);

  constructor(
    @InjectRepository(TravelRoute)
    private travelRouteRepository: Repository<TravelRoute>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private routeMatchingService: RouteMatchingService,
  ) {}

  async createRoute(userId: string, createDto: CreateTravelRouteDto): Promise<TravelRoute> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user has KYC verified
    if (user.kycStatus !== 'VERIFIED') {
      throw new BadRequestException('KYC verification required to post travel routes');
    }

    const route = this.travelRouteRepository.create({
      ...createDto,
      travelerId: userId,
      maxParcelsAllowed: createDto.maxParcelsAllowed || 2,
      currentParcelsCount: 0,
      isActive: true,
      isCompleted: false,
    });

    const savedRoute = await this.travelRouteRepository.save(route);

    // Index in Redis for fast matching
    await this.routeMatchingService.indexTravelRoute(
      savedRoute.id,
      savedRoute.routePolyline,
    );

    this.logger.log(`Created travel route ${savedRoute.id} for user ${userId}`);
    return savedRoute;
  }

  async getActiveRoutes(userId: string): Promise<TravelRoute[]> {
    return this.travelRouteRepository.find({
      where: {
        travelerId: userId,
        isActive: true,
        isCompleted: false,
      },
      order: {
        departureTime: 'ASC',
      },
    });
  }

  async getRouteById(routeId: string): Promise<TravelRoute> {
    const route = await this.travelRouteRepository.findOne({
      where: { id: routeId },
    });

    if (!route) {
      throw new NotFoundException('Route not found');
    }

    return route;
  }

  async completeRoute(routeId: string): Promise<void> {
    const route = await this.getRouteById(routeId);
    
    route.isCompleted = true;
    route.isActive = false;
    
    await this.travelRouteRepository.save(route);
    await this.routeMatchingService.removeRoute(routeId);

    this.logger.log(`Completed route ${routeId}`);
  }

  async cancelRoute(routeId: string, userId: string): Promise<void> {
    const route = await this.getRouteById(routeId);

    if (route.travelerId !== userId) {
      throw new BadRequestException('Unauthorized to cancel this route');
    }

    if (route.currentParcelsCount > 0) {
      throw new BadRequestException('Cannot cancel route with assigned parcels');
    }

    route.isActive = false;
    await this.travelRouteRepository.save(route);
    await this.routeMatchingService.removeRoute(routeId);

    this.logger.log(`Cancelled route ${routeId}`);
  }

  async incrementParcelCount(routeId: string): Promise<void> {
    const route = await this.getRouteById(routeId);
    route.currentParcelsCount += 1;
    await this.travelRouteRepository.save(route);
  }

  async decrementParcelCount(routeId: string): Promise<void> {
    const route = await this.getRouteById(routeId);
    if (route.currentParcelsCount > 0) {
      route.currentParcelsCount -= 1;
      await this.travelRouteRepository.save(route);
    }
  }
}
