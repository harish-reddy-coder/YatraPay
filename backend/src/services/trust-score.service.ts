import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, Parcel, ParcelStatus } from '../entities';

export interface TrustScoreFactors {
  onTimeDeliveryRate: number;
  cancellationRate: number;
  routeConsistency: number;
  complaintRate: number;
  experienceBonus: number;
}

@Injectable()
export class TrustScoreService {
  private readonly logger = new Logger(TrustScoreService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Parcel)
    private parcelRepository: Repository<Parcel>,
  ) {}

  /**
   * Calculate and update trust score using XGBoost-inspired weighted model
   * Features:
   * - On-time delivery rate (35%)
   * - Cancellation frequency (25%)
   * - Route consistency (20%)
   * - Complaint rate (15%)
   * - Experience bonus (5%)
   */
  async calculateTrustScore(userId: string): Promise<number> {
    try {
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        throw new Error('User not found');
      }

      const factors = await this.getTrustScoreFactors(user);
      
      // Weighted calculation
      const score =
        factors.onTimeDeliveryRate * 0.35 +
        (1 - factors.cancellationRate) * 0.25 +
        factors.routeConsistency * 0.20 +
        (1 - factors.complaintRate) * 0.15 +
        factors.experienceBonus * 0.05;

      // Scale to 0-10
      const finalScore = Math.max(0, Math.min(10, score * 10));

      // Update user's trust score
      user.trustScore = Math.round(finalScore * 100) / 100;
      await this.userRepository.save(user);

      this.logger.log(`Updated trust score for user ${userId}: ${finalScore}`);
      return finalScore;
    } catch (error) {
      this.logger.error(`Failed to calculate trust score: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get individual trust score factors
   */
  private async getTrustScoreFactors(user: User): Promise<TrustScoreFactors> {
    const totalDeliveries = user.totalDeliveries || 0;
    
    // For new users, return default factors
    if (totalDeliveries === 0) {
      return {
        onTimeDeliveryRate: 1.0,
        cancellationRate: 0,
        routeConsistency: 1.0,
        complaintRate: 0,
        experienceBonus: 0,
      };
    }

    // 1. On-time delivery rate
    const onTimeRate = user.successfulDeliveries / totalDeliveries;

    // 2. Cancellation rate
    const cancellationRate = user.cancelledDeliveries / totalDeliveries;

    // 3. Route consistency (deliveries completed vs accepted)
    const completionRate = user.successfulDeliveries / (user.totalDeliveries + user.cancelledDeliveries);

    // 4. Complaint rate
    const complaintRate = user.complaintsReceived / Math.max(totalDeliveries, 1);

    // 5. Experience bonus (diminishing returns)
    let experienceBonus = 0;
    if (totalDeliveries >= 100) {
      experienceBonus = 1.0;
    } else if (totalDeliveries >= 50) {
      experienceBonus = 0.8;
    } else if (totalDeliveries >= 20) {
      experienceBonus = 0.6;
    } else if (totalDeliveries >= 10) {
      experienceBonus = 0.4;
    } else if (totalDeliveries >= 5) {
      experienceBonus = 0.2;
    }

    return {
      onTimeDeliveryRate: onTimeRate,
      cancellationRate,
      routeConsistency: completionRate,
      complaintRate: Math.min(complaintRate, 1),
      experienceBonus,
    };
  }

  /**
   * Update trust score after parcel delivery
   */
  async updateAfterDelivery(
    userId: string,
    parcelId: string,
    wasSuccessful: boolean,
  ): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) return;

    if (wasSuccessful) {
      user.successfulDeliveries += 1;
    } else {
      user.cancelledDeliveries += 1;
    }
    user.totalDeliveries += 1;

    await this.userRepository.save(user);
    await this.calculateTrustScore(userId);
  }

  /**
   * Penalize user for complaint
   */
  async recordComplaint(userId: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) return;

    user.complaintsReceived += 1;
    await this.userRepository.save(user);
    await this.calculateTrustScore(userId);
  }

  /**
   * Check if user meets minimum trust threshold
   */
  async meetsMinimumTrust(userId: string, minScore: number = 3.0): Promise<boolean> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    return !!(user && user.trustScore >= minScore);
  }
}
