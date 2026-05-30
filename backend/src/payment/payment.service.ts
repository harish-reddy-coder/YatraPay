import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Razorpay from 'razorpay';
import { Transaction, User, Parcel } from '../entities';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private razorpay: Razorpay;

  constructor(
    private configService: ConfigService,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Parcel)
    private parcelRepository: Repository<Parcel>,
  ) {
    // Initialize Razorpay (mock if keys not available)
    try {
      this.razorpay = new Razorpay({
        key_id: this.configService.get('RAZORPAY_KEY_ID') || 'rzp_test_mock',
        key_secret: this.configService.get('RAZORPAY_KEY_SECRET') || 'mock_secret',
      });
    } catch (error) {
      this.logger.warn('Razorpay not configured, using mock mode');
    }
  }

  /**
   * Create payment order for parcel
   */
  async createPaymentOrder(parcelId: string, userId: string): Promise<any> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    
    if (!parcel || parcel.senderId !== userId) {
      throw new BadRequestException('Invalid parcel');
    }

    const amountInPaise = Math.round(parcel.deliveryFee * 100);

    try {
      // In production, this would create actual Razorpay order
      // For MVP, we'll simulate it
      const order = {
        id: `order_${Date.now()}`,
        amount: amountInPaise,
        currency: 'INR',
        status: 'created',
      };

      this.logger.log(`Created payment order ${order.id} for parcel ${parcelId}`);

      return {
        orderId: order.id,
        amount: parcel.deliveryFee,
        currency: 'INR',
        key: this.configService.get('RAZORPAY_KEY_ID'),
      };
    } catch (error) {
      this.logger.error(`Payment order creation failed: ${error.message}`);
      throw new BadRequestException('Failed to create payment order');
    }
  }

  /**
   * Verify payment and create transaction (Escrow model)
   */
  async verifyAndHoldPayment(
    parcelId: string,
    paymentId: string,
    signature: string,
  ): Promise<void> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    
    if (!parcel) {
      throw new BadRequestException('Invalid parcel');
    }

    // In production, verify Razorpay signature here
    // For MVP, we'll simulate successful verification

    // Create transaction record (payment held in escrow)
    const transaction = this.transactionRepository.create({
      userId: parcel.senderId,
      parcelId: parcel.id,
      type: 'DEBIT',
      amount: parcel.deliveryFee,
      balanceAfter: 0,
      description: `Payment for parcel ${parcelId}`,
      paymentGatewayId: paymentId,
      status: 'HELD_IN_ESCROW',
    });

    await this.transactionRepository.save(transaction);

    // Update parcel
    parcel.paymentId = paymentId;
    await this.parcelRepository.save(parcel);

    this.logger.log(`Payment ${paymentId} held in escrow for parcel ${parcelId}`);
  }

  /**
   * Release payment to traveler after successful delivery
   */
  async releasePaymentToTraveler(parcelId: string): Promise<void> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    
    if (!parcel || parcel.paymentReleased) {
      return;
    }

    const traveler = await this.userRepository.findOne({
      where: { id: parcel.assignedTravelerId },
    });

    if (!traveler) {
      throw new BadRequestException('Traveler not found');
    }

    // Update traveler wallet
    const previousBalance = traveler.walletBalance;
    traveler.walletBalance += parcel.travelerEarning;
    traveler.totalEarnings += parcel.travelerEarning;
    await this.userRepository.save(traveler);

    // Create transaction record
    const transaction = this.transactionRepository.create({
      userId: traveler.id,
      parcelId: parcel.id,
      type: 'CREDIT',
      amount: parcel.travelerEarning,
      balanceAfter: traveler.walletBalance,
      description: `Delivery payment for parcel ${parcelId}`,
      paymentGatewayId: parcel.paymentId,
      status: 'COMPLETED',
    });

    await this.transactionRepository.save(transaction);

    // Mark payment as released
    parcel.paymentReleased = true;
    await this.parcelRepository.save(parcel);

    this.logger.log(
      `Released ₹${parcel.travelerEarning} to traveler ${traveler.id} for parcel ${parcelId}`,
    );
  }

  /**
   * Refund payment to sender (in case of cancellation)
   */
  async refundToSender(parcelId: string): Promise<void> {
    const parcel = await this.parcelRepository.findOne({ where: { id: parcelId } });
    
    if (!parcel || !parcel.paymentId) {
      return;
    }

    // In production, initiate Razorpay refund
    // For MVP, simulate refund

    const transaction = this.transactionRepository.create({
      userId: parcel.senderId,
      parcelId: parcel.id,
      type: 'REFUND',
      amount: parcel.deliveryFee,
      balanceAfter: 0,
      description: `Refund for cancelled parcel ${parcelId}`,
      paymentGatewayId: parcel.paymentId,
      status: 'COMPLETED',
    });

    await this.transactionRepository.save(transaction);

    this.logger.log(`Refunded ₹${parcel.deliveryFee} to sender for parcel ${parcelId}`);
  }

  /**
   * Withdraw funds from wallet to bank account
   */
  async withdrawToBank(userId: string, amount: number): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.walletBalance < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    // In production, initiate bank transfer via Razorpay
    // For MVP, simulate withdrawal

    const previousBalance = user.walletBalance;
    user.walletBalance -= amount;
    await this.userRepository.save(user);

    const transaction = this.transactionRepository.create({
      userId: user.id,
      type: 'WITHDRAWAL',
      amount: amount,
      balanceAfter: user.walletBalance,
      description: 'Withdrawal to bank account',
      status: 'COMPLETED',
    });

    await this.transactionRepository.save(transaction);

    this.logger.log(`Withdrew ₹${amount} from user ${userId} wallet`);
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(userId: string): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}
