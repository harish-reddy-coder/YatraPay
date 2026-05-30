import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

export enum UserRole {
  TRAVELER = 'TRAVELER',
  SENDER = 'SENDER',
  BOTH = 'BOTH',
}

export enum KYCStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  phone: string;

  @Column()
  password: string;

  @Column()
  fullName: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.BOTH,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: KYCStatus,
    default: KYCStatus.PENDING,
  })
  kycStatus: KYCStatus;

  @Column({ nullable: true })
  aadhaarNumber: string;

  @Column({ nullable: true })
  aadhaarDocumentUrl: string;

  @Column({ nullable: true })
  profilePhotoUrl: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 5.0 })
  trustScore: number;

  @Column({ type: 'int', default: 0 })
  totalDeliveries: number;

  @Column({ type: 'int', default: 0 })
  successfulDeliveries: number;

  @Column({ type: 'int', default: 0 })
  cancelledDeliveries: number;

  @Column({ type: 'int', default: 0 })
  complaintsReceived: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalEarnings: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  walletBalance: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => TravelRoute, route => route.traveler)
  travelRoutes: TravelRoute[];

  @OneToMany(() => Parcel, parcel => parcel.sender)
  sentParcels: Parcel[];

  @OneToMany(() => Parcel, parcel => parcel.assignedTraveler)
  assignedParcels: Parcel[];
}

@Entity('travel_routes')
export class TravelRoute {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  travelerId: string;

  @Column()
  fromLocation: string;

  @Column()
  toLocation: string;

  @Column({ type: 'jsonb' })
  fromCoordinates: { lat: number; lng: number };

  @Column({ type: 'jsonb' })
  toCoordinates: { lat: number; lng: number };

  @Column({ type: 'jsonb' })
  routePolyline: any; // GeoJSON LineString

  @Column({ type: 'timestamp' })
  departureTime: Date;

  @Column({ type: 'timestamp' })
  estimatedArrivalTime: Date;

  @Column()
  travelMode: string; // BUS, TRAIN, FLIGHT, CAR, BIKE

  @Column({ nullable: true })
  vehicleNumber: string;

  @Column({ nullable: true })
  ticketDocumentUrl: string;

  @Column({ type: 'int', default: 2 })
  maxParcelsAllowed: number;

  @Column({ type: 'int', default: 0 })
  currentParcelsCount: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isCompleted: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column('uuid')
  traveler: User;

  @OneToMany(() => Parcel, parcel => parcel.assignedRoute)
  parcels: Parcel[];
}

export enum ParcelStatus {
  PENDING_MATCH = 'PENDING_MATCH',
  MATCHED = 'MATCHED',
  ACCEPTED = 'ACCEPTED',
  PICKUP_CONFIRMED = 'PICKUP_CONFIRMED',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  FAILED = 'FAILED',
}

export enum ParcelCategory {
  DOCUMENTS = 'DOCUMENTS',
  ELECTRONICS_SMALL = 'ELECTRONICS_SMALL',
  CLOTHES = 'CLOTHES',
  BOOKS = 'BOOKS',
  GIFTS = 'GIFTS',
  FOOD_PACKAGED = 'FOOD_PACKAGED',
  MEDICINE = 'MEDICINE',
  OTHER = 'OTHER',
}

@Entity('parcels')
export class Parcel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  senderId: string;

  @Column('uuid', { nullable: true })
  assignedTravelerId: string;

  @Column('uuid', { nullable: true })
  assignedRouteId: string;

  @Column()
  pickupLocation: string;

  @Column()
  dropLocation: string;

  @Column({ type: 'jsonb' })
  pickupCoordinates: { lat: number; lng: number };

  @Column({ type: 'jsonb' })
  dropCoordinates: { lat: number; lng: number };

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  weightKg: number;

  @Column({
    type: 'enum',
    enum: ParcelCategory,
  })
  category: ParcelCategory;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'jsonb', nullable: true })
  imageUrls: string[];

  @Column({
    type: 'enum',
    enum: ParcelStatus,
    default: ParcelStatus.PENDING_MATCH,
  })
  status: ParcelStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  deliveryFee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  travelerEarning: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  platformFee: number;

  @Column({ nullable: true })
  pickupOTP: string;

  @Column({ nullable: true })
  deliveryOTP: string;

  @Column({ type: 'timestamp', nullable: true })
  pickupConfirmedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt: Date;

  @Column({ type: 'timestamp' })
  requiredByTime: Date;

  @Column({ default: false })
  isUrgent: boolean;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  matchScore: number;

  @Column({ type: 'text', nullable: true })
  cancellationReason: string;

  @Column({ nullable: true })
  paymentId: string;

  @Column({ default: false })
  paymentReleased: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column('uuid')
  sender: User;

  @Column('uuid', { nullable: true })
  assignedTraveler: User;

  @Column('uuid', { nullable: true })
  assignedRoute: TravelRoute;
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  userId: string;

  @Column('uuid', { nullable: true })
  parcelId: string;

  @Column()
  type: string; // CREDIT, DEBIT, REFUND, WITHDRAWAL

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  balanceAfter: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  paymentGatewayId: string;

  @Column({ default: 'COMPLETED' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('tracking_events')
export class TrackingEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  parcelId: string;

  @Column()
  eventType: string; // MATCHED, ACCEPTED, PICKED_UP, IN_TRANSIT, DELIVERED, etc.

  @Column({ type: 'jsonb', nullable: true })
  location: { lat: number; lng: number };

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}
