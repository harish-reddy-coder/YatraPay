import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Parcel, ParcelStatus, ParcelCategory, TravelRoute, User } from '../entities';
import { RouteMatchingService } from '../services/route-matching.service';
import { TrustScoreService } from '../services/trust-score.service';
import { EventsGateway } from '../events/events.gateway';

export class CreateParcelDto {
  pickupLocation: string;
  dropLocation: string;
  pickupCoordinates: { lat: number; lng: number };
  dropCoordinates: { lat: number; lng: number };
  weightKg: number;
  category: ParcelCategory;
  description: string;
  imageUrls?: string[];
  requiredByTime: Date;
  isUrgent?: boolean;
}

@Injectable()
export class ParcelsService {
  private readonly logger = new Logger(ParcelsService.name);

  constructor(
    @InjectRepository(Parcel)
    private parcelRepository: Repository<Parcel>,
    @InjectRepository(TravelRoute)
    private travelRouteRepository: Repository<TravelRoute>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private routeMatchingService: RouteMatchingService,
    private trustScoreService: TrustScoreService,
    private eventsGateway: EventsGateway,
  ) {}

  async createParcel(userId: string, createDto: CreateParcelDto): Promise<Parcel> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate weight
    if (createDto.weightKg > 2) {
      throw new BadRequestException('Parcel weight cannot exceed 2kg');
    }

    // Calculate fees
    const deliveryFee = this.calculateDeliveryFee(createDto);
    const platformFee = deliveryFee * 0.15; // 15% platform fee
    const travelerEarning = deliveryFee - platformFee;

    // Generate OTPs
    const pickupOTP = this.generateOTP();
    const deliveryOTP = this.generateOTP();

    const parcel = this.parcelRepository.create({
      ...createDto,
      senderId: userId,
      status: ParcelStatus.PENDING_MATCH,
      deliveryFee,
      travelerEarning,
      platformFee,
      pickupOTP,
      deliveryOTP,
      isUrgent: createDto.isUrgent || false,
    });

    const savedParcel = await this.parcelRepository.save(parcel);

    this.logger.log(`Created parcel ${savedParcel.id} for user ${userId}`);

    // Trigger auto-matching
    await this.findAndMatchTraveler(savedParcel);

    return savedParcel;
  }

  /**
   * Core matching logic: Find best traveler for parcel
   */
  private async findAndMatchTraveler(parcel: Parcel): Promise<void> {
    try {
      // Get all active routes
      const activeRoutes = await this.travelRouteRepository.find({
        where: {
          isActive: true,
          isCompleted: false,
        },
      });

      if (activeRoutes.length === 0) {
        this.logger.log(`No active routes available for parcel ${parcel.id}`);
        return;
      }

      // Prepare route data for matching
      const routeData = await Promise.all(
        activeRoutes.map(async (route) => {
          const traveler = await this.userRepository.findOne({
            where: { id: route.travelerId },
          });

          return {
            routeId: route.id,
            travelerId: route.travelerId,
            routePolyline: route.routePolyline,
            departureTime: route.departureTime,
            estimatedArrivalTime: route.estimatedArrivalTime,
            currentParcelsCount: route.currentParcelsCount,
            maxParcelsAllowed: route.maxParcelsAllowed,
            trustScore: traveler?.trustScore || 5.0,
          };
        }),
      );

      // Find matching routes
      const matches = await this.routeMatchingService.findMatchingRoutes(
        {
          pickupCoordinates: parcel.pickupCoordinates,
          dropCoordinates: parcel.dropCoordinates,
          requiredByTime: parcel.requiredByTime,
          isUrgent: parcel.isUrgent,
          weightKg: parcel.weightKg,
        },
        routeData,
      );

      if (matches.length === 0) {
        this.logger.log(`No matching routes found for parcel ${parcel.id}`);
        return;
      }

      // Assign to best match
      const bestMatch = matches[0];
      await this.assignParcelToTraveler(
        parcel.id,
        bestMatch.travelerId,
        bestMatch.routeId,
        bestMatch.matchScore,
      );

      this.logger.log(
        `Matched parcel ${parcel.id} with traveler ${bestMatch.travelerId} (score: ${bestMatch.matchScore})`,
      );
    } catch (error) {
      this.logger.error(`Error in auto-matching: ${error.message}`);
    }
  }

  private async assignParcelToTraveler(
    parcelId: string,
    travelerId: string,
    routeId: string,
    matchScore: number,
  ): Promise<void> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    if (!parcel) return;

    parcel.assignedTravelerId = travelerId;
    parcel.assignedRouteId = routeId;
    parcel.status = ParcelStatus.MATCHED;
    parcel.matchScore = matchScore;

    await this.parcelRepository.save(parcel);

    // Increment route parcel count
    const route = await this.travelRouteRepository.findOne({ where: { id: routeId } });
    if (route) {
      route.currentParcelsCount += 1;
      await this.travelRouteRepository.save(route);
    }

    // Notify traveler via WebSocket
    this.eventsGateway.notifyParcelMatched(travelerId, parcel);
  }

  async acceptParcel(parcelId: string, travelerId: string): Promise<void> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    
    if (!parcel) {
      throw new NotFoundException('Parcel not found');
    }

    if (parcel.assignedTravelerId !== travelerId) {
      throw new BadRequestException('Not authorized');
    }

    parcel.status = ParcelStatus.ACCEPTED;
    await this.parcelRepository.save(parcel);

    // Notify sender
    this.eventsGateway.notifyParcelAccepted(parcel.senderId, parcel);
  }

  async confirmPickup(parcelId: string, otp: string): Promise<void> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    
    if (!parcel) {
      throw new NotFoundException('Parcel not found');
    }

    if (parcel.pickupOTP !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    parcel.status = ParcelStatus.PICKUP_CONFIRMED;
    parcel.pickupConfirmedAt = new Date();
    await this.parcelRepository.save(parcel);

    this.eventsGateway.notifyPickupConfirmed(parcel.senderId, parcel);
  }

  async confirmDelivery(parcelId: string, otp: string): Promise<void> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    
    if (!parcel) {
      throw new NotFoundException('Parcel not found');
    }

    if (parcel.deliveryOTP !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    parcel.status = ParcelStatus.DELIVERED;
    parcel.deliveredAt = new Date();
    await this.parcelRepository.save(parcel);

    // Update trust scores
    await this.trustScoreService.updateAfterDelivery(
      parcel.assignedTravelerId,
      parcel.id,
      true,
    );

    // Release payment to traveler
    await this.releasePayment(parcel);

    this.eventsGateway.notifyDeliveryCompleted(parcel.senderId, parcel);
    this.eventsGateway.notifyDeliveryCompleted(parcel.assignedTravelerId, parcel);
  }

  private async releasePayment(parcel: Parcel): Promise<void> {
    // Update traveler's wallet
    const traveler = await this.userRepository.findOne({
      where: { id: parcel.assignedTravelerId },
    });

    if (traveler) {
      traveler.walletBalance += parcel.travelerEarning;
      traveler.totalEarnings += parcel.travelerEarning;
      await this.userRepository.save(traveler);
    }

    parcel.paymentReleased = true;
    await this.parcelRepository.save(parcel);

    this.logger.log(`Released payment of ₹${parcel.travelerEarning} to traveler ${parcel.assignedTravelerId}`);
  }

  async getMyParcels(userId: string): Promise<Parcel[]> {
    return this.parcelRepository.find({
      where: [
        { senderId: userId },
        { assignedTravelerId: userId },
      ],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async getActiveParcels(userId: string): Promise<Parcel[]> {
    return this.parcelRepository.find({
      where: {
        assignedTravelerId: userId,
        status: ParcelStatus.ACCEPTED,
      },
    });
  }

  private calculateDeliveryFee(createDto: CreateParcelDto): number {
    // Simple distance-based pricing
    const distance = this.calculateDistance(
      createDto.pickupCoordinates,
      createDto.dropCoordinates,
    );

    let baseFee = 30; // ₹30 base fee
    const perKmRate = 5; // ₹5 per km

    let fee = baseFee + distance * perKmRate;

    // Urgency premium
    if (createDto.isUrgent) {
      fee *= 1.5;
    }

    return Math.round(fee);
  }

  private calculateDistance(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number },
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(to.lat - from.lat);
    const dLon = this.toRad(to.lng - from.lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(from.lat)) *
        Math.cos(this.toRad(to.lat)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
