import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ParcelsService, CreateParcelDto } from './parcels.service';

@Controller('parcels')
@UseGuards(AuthGuard('jwt'))
export class ParcelsController {
  constructor(private parcelsService: ParcelsService) {}

  @Post()
  async createParcel(@Request() req, @Body() createDto: CreateParcelDto) {
    return this.parcelsService.createParcel(req.user.userId, createDto);
  }

  @Get('my-parcels')
  async getMyParcels(@Request() req) {
    return this.parcelsService.getMyParcels(req.user.userId);
  }

  @Get('active')
  async getActiveParcels(@Request() req) {
    return this.parcelsService.getActiveParcels(req.user.userId);
  }

  @Put(':id/accept')
  async acceptParcel(@Param('id') id: string, @Request() req) {
    await this.parcelsService.acceptParcel(id, req.user.userId);
    return { message: 'Parcel accepted successfully' };
  }

  @Put(':id/confirm-pickup')
  async confirmPickup(@Param('id') id: string, @Body() body: { otp: string }) {
    await this.parcelsService.confirmPickup(id, body.otp);
    return { message: 'Pickup confirmed successfully' };
  }

  @Put(':id/confirm-delivery')
  async confirmDelivery(@Param('id') id: string, @Body() body: { otp: string }) {
    await this.parcelsService.confirmDelivery(id, body.otp);
    return { message: 'Delivery confirmed successfully' };
  }
}
