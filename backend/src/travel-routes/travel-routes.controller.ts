import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TravelRoutesService, CreateTravelRouteDto } from './travel-routes.service';

@Controller('travel-routes')
@UseGuards(AuthGuard('jwt'))
export class TravelRoutesController {
  constructor(private travelRoutesService: TravelRoutesService) {}

  @Post()
  async createRoute(@Request() req, @Body() createDto: CreateTravelRouteDto) {
    return this.travelRoutesService.createRoute(req.user.userId, createDto);
  }

  @Get('my-routes')
  async getMyRoutes(@Request() req) {
    return this.travelRoutesService.getActiveRoutes(req.user.userId);
  }

  @Get(':id')
  async getRoute(@Param('id') id: string) {
    return this.travelRoutesService.getRouteById(id);
  }

  @Put(':id/complete')
  async completeRoute(@Param('id') id: string) {
    await this.travelRoutesService.completeRoute(id);
    return { message: 'Route completed successfully' };
  }

  @Delete(':id')
  async cancelRoute(@Param('id') id: string, @Request() req) {
    await this.travelRoutesService.cancelRoute(id, req.user.userId);
    return { message: 'Route cancelled successfully' };
  }
}
