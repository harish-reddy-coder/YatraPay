import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParcelsService } from './parcels.service';
import { ParcelsController } from './parcels.controller';
import { Parcel, TravelRoute, User } from '../entities';
import { RouteMatchingService } from '../services/route-matching.service';
import { TrustScoreService } from '../services/trust-score.service';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Parcel, TravelRoute, User]),
    EventsModule,
  ],
  controllers: [ParcelsController],
  providers: [ParcelsService, RouteMatchingService, TrustScoreService],
  exports: [ParcelsService],
})
export class ParcelsModule {}
