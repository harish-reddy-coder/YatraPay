import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TravelRoutesService } from './travel-routes.service';
import { TravelRoutesController } from './travel-routes.controller';
import { TravelRoute, User } from '../entities';
import { RouteMatchingService } from '../services/route-matching.service';

@Module({
  imports: [TypeOrmModule.forFeature([TravelRoute, User])],
  controllers: [TravelRoutesController],
  providers: [TravelRoutesService, RouteMatchingService],
  exports: [TravelRoutesService],
})
export class TravelRoutesModule {}
