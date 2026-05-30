import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { distance, length, nearestPointOnLine } from '@turf/turf';
import { lineString, point } from '@turf/helpers';
import pointToLineDistance from '@turf/point-to-line-distance';
import booleanPointOnLine from '@turf/boolean-point-on-line';

export interface RouteMatchRequest {
  pickupCoordinates: { lat: number; lng: number };
  dropCoordinates: { lat: number; lng: number };
  requiredByTime: Date;
  isUrgent: boolean;
  weightKg: number;
}

export interface TravelerRouteData {
  routeId: string;
  travelerId: string;
  routePolyline: any; // GeoJSON
  departureTime: Date;
  estimatedArrivalTime: Date;
  currentParcelsCount: number;
  maxParcelsAllowed: number;
  trustScore: number;
}

export interface MatchResult {
  routeId: string;
  travelerId: string;
  matchScore: number;
  routeOverlapPercentage: number;
  timeCompatibilityScore: number;
  trustScore: number;
  urgencyBonus: number;
}

@Injectable()
export class RouteMatchingService {
  private readonly logger = new Logger(RouteMatchingService.name);
  private readonly redis: Redis;
  private readonly MAX_DETOUR_METERS: number;

  constructor(private configService: ConfigService) {
    this.redis = new Redis({
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    });
    this.MAX_DETOUR_METERS = this.configService.get('MAX_DETOUR_METERS', 500);
  }

  /**
   * Core Route-Locked Matching Algorithm
   * Matches parcels ONLY if pickup and drop points lie on traveler's existing route
   */
  async findMatchingRoutes(
    request: RouteMatchRequest,
    availableRoutes: TravelerRouteData[],
  ): Promise<MatchResult[]> {
    this.logger.log(`Finding matches for parcel: ${JSON.stringify(request)}`);
    
    const matchResults: MatchResult[] = [];

    for (const route of availableRoutes) {
      // Skip if route is full
      if (route.currentParcelsCount >= route.maxParcelsAllowed) {
        continue;
      }

      // Check route-lock constraint
      const isRouteLocked = this.validateRouteLock(
        request.pickupCoordinates,
        request.dropCoordinates,
        route.routePolyline,
      );

      if (!isRouteLocked) {
        this.logger.debug(`Route ${route.routeId} failed route-lock validation`);
        continue;
      }

      // Calculate match score
      const matchScore = this.calculateMatchScore(request, route);

      matchResults.push({
        routeId: route.routeId,
        travelerId: route.travelerId,
        matchScore: matchScore.totalScore,
        routeOverlapPercentage: matchScore.routeOverlap,
        timeCompatibilityScore: matchScore.timeCompatibility,
        trustScore: matchScore.trustScore,
        urgencyBonus: matchScore.urgencyBonus,
      });
    }

    // Sort by match score descending
    matchResults.sort((a, b) => b.matchScore - a.matchScore);

    this.logger.log(`Found ${matchResults.length} matching routes`);
    return matchResults;
  }

  /**
   * Validates that pickup and drop points lie on the traveler's route
   * without requiring significant detours
   */
  private validateRouteLock(
    pickupCoords: { lat: number; lng: number },
    dropCoords: { lat: number; lng: number },
    routePolyline: any,
  ): boolean {
    try {
      const route = lineString(routePolyline.coordinates);
      const pickup = point([pickupCoords.lng, pickupCoords.lat]);
      const drop = point([dropCoords.lng, dropCoords.lat]);

      // Calculate distance from points to route
      const pickupDistance = pointToLineDistance(pickup, route, { units: 'meters' });
      const dropDistance = pointToLineDistance(drop, route, { units: 'meters' });

      this.logger.debug(`Pickup distance: ${pickupDistance}m, Drop distance: ${dropDistance}m`);

      // Both points must be within max detour distance
      if (
        pickupDistance > this.MAX_DETOUR_METERS ||
        dropDistance > this.MAX_DETOUR_METERS
      ) {
        return false;
      }

      // Ensure pickup comes before drop along the route
      const pickupOnRoute = this.findPointPositionOnRoute(pickup, route);
      const dropOnRoute = this.findPointPositionOnRoute(drop, route);

      return pickupOnRoute < dropOnRoute;
    } catch (error) {
      this.logger.error(`Route lock validation error: ${error.message}`);
      return false;
    }
  }

  /**
   * Find the position of a point along a route (0 to 1)
   */
  private findPointPositionOnRoute(point: any, route: any): number {
    const nearestPoint = nearestPointOnLine(route, point);
    return nearestPoint.properties.location || 0;
  }

  /**
   * Calculate comprehensive match score (Uber-style scoring)
   * - Route overlap: 40%
   * - Time compatibility: 25%
   * - Trust score: 20%
   * - Urgency: 15%
   */
  private calculateMatchScore(
    request: RouteMatchRequest,
    route: TravelerRouteData,
  ): {
    totalScore: number;
    routeOverlap: number;
    timeCompatibility: number;
    trustScore: number;
    urgencyBonus: number;
  } {
    // 1. Route Overlap Score (40%)
    const routeOverlap = this.calculateRouteOverlap(
      request.pickupCoordinates,
      request.dropCoordinates,
      route.routePolyline,
    );
    const routeScore = routeOverlap * 0.4;

    // 2. Time Compatibility Score (25%)
    const timeCompatibility = this.calculateTimeCompatibility(
      request.requiredByTime,
      route.departureTime,
      route.estimatedArrivalTime,
    );
    const timeScore = timeCompatibility * 0.25;

    // 3. Trust Score (20%)
    const normalizedTrust = Math.min(route.trustScore / 10, 1); // Normalize to 0-1
    const trustScoreWeighted = normalizedTrust * 0.2;

    // 4. Urgency Bonus (15%)
    const urgencyBonus = request.isUrgent ? 0.15 : 0.1;

    const totalScore =
      routeScore + timeScore + trustScoreWeighted + urgencyBonus;

    return {
      totalScore: Math.round(totalScore * 100) / 100,
      routeOverlap,
      timeCompatibility,
      trustScore: route.trustScore,
      urgencyBonus,
    };
  }

  /**
   * Calculate how well the parcel route overlaps with travel route
   */
  private calculateRouteOverlap(
    pickupCoords: { lat: number; lng: number },
    dropCoords: { lat: number; lng: number },
    routePolyline: any,
  ): number {
    try {
      const parcelDistance = distance(
        [pickupCoords.lng, pickupCoords.lat],
        [dropCoords.lng, dropCoords.lat],
        { units: 'kilometers' },
      );

      const routeDistance = length(routePolyline, { units: 'kilometers' });

      // Higher score if parcel distance is significant portion of route
      const overlapRatio = Math.min(parcelDistance / routeDistance, 1);
      
      return overlapRatio;
    } catch (error) {
      this.logger.error(`Route overlap calculation error: ${error.message}`);
      return 0;
    }
  }

  /**
   * Calculate time compatibility between parcel requirement and travel schedule
   */
  private calculateTimeCompatibility(
    requiredByTime: Date,
    departureTime: Date,
    arrivalTime: Date,
  ): number {
    const requiredTime = new Date(requiredByTime).getTime();
    const departure = new Date(departureTime).getTime();
    const arrival = new Date(arrivalTime).getTime();

    // Parcel must be delivered before required time
    if (arrival > requiredTime) {
      return 0;
    }

    // Perfect score if arrival is well before required time
    const timeBuffer = requiredTime - arrival;
    const oneHour = 60 * 60 * 1000;

    if (timeBuffer > 4 * oneHour) {
      return 1.0; // 4+ hours buffer
    } else if (timeBuffer > 2 * oneHour) {
      return 0.8; // 2-4 hours buffer
    } else if (timeBuffer > oneHour) {
      return 0.6; // 1-2 hours buffer
    } else {
      return 0.4; // Less than 1 hour buffer
    }
  }

  /**
   * Index active travel route in Redis GEO for fast spatial queries
   */
  async indexTravelRoute(
    routeId: string,
    routePolyline: any,
  ): Promise<void> {
    try {
      // Index start and end points
      const coordinates = routePolyline.coordinates;
      const startPoint = coordinates[0];
      const endPoint = coordinates[coordinates.length - 1];

      await this.redis.geoadd(
        'active_routes:start',
        startPoint[0],
        startPoint[1],
        routeId,
      );

      await this.redis.geoadd(
        'active_routes:end',
        endPoint[0],
        endPoint[1],
        routeId,
      );

      // Store full route data
      await this.redis.setex(
        `route:${routeId}`,
        86400, // 24 hours TTL
        JSON.stringify(routePolyline),
      );

      this.logger.log(`Indexed route ${routeId} in Redis GEO`);
    } catch (error) {
      this.logger.error(`Failed to index route: ${error.message}`);
    }
  }

  /**
   * Find nearby active routes using Redis GEO
   */
  async findNearbyRoutes(
    latitude: number,
    longitude: number,
    radiusKm: number = 50,
  ): Promise<string[]> {
    try {
      const nearbyStarts = await this.redis.georadius(
        'active_routes:start',
        longitude,
        latitude,
        radiusKm,
        'km',
      );

      return (nearbyStarts as string[]) || [];
    } catch (error) {
      this.logger.error(`Failed to find nearby routes: ${error.message}`);
      return [];
    }
  }

  /**
   * Remove route from Redis when completed/cancelled
   */
  async removeRoute(routeId: string): Promise<void> {
    try {
      await this.redis.zrem('active_routes:start', routeId);
      await this.redis.zrem('active_routes:end', routeId);
      await this.redis.del(`route:${routeId}`);
      
      this.logger.log(`Removed route ${routeId} from Redis`);
    } catch (error) {
      this.logger.error(`Failed to remove route: ${error.message}`);
    }
  }
}
