import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './config/database.module';
import { AuthModule } from './auth/auth.module';
import { TravelRoutesModule } from './travel-routes/travel-routes.module';
import { ParcelsModule } from './parcels/parcels.module';
import { EventsModule } from './events/events.module';
import { PaymentModule } from './payment/payment.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    AuthModule,
    TravelRoutesModule,
    ParcelsModule,
    EventsModule,
    PaymentModule,
    HealthModule,
  ],
})
export class AppModule {}
