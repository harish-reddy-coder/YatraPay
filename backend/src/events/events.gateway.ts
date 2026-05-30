import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);
  private userSockets: Map<string, string> = new Map(); // userId -> socketId

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    // Remove from user sockets
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId);
        break;
      }
    }
  }

  @SubscribeMessage('register')
  handleRegister(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string },
  ) {
    this.userSockets.set(data.userId, client.id);
    this.logger.log(`User ${data.userId} registered with socket ${client.id}`);
    return { status: 'registered' };
  }

  @SubscribeMessage('updateLocation')
  handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; location: { lat: number; lng: number } },
  ) {
    // Broadcast location to relevant parties
    this.logger.debug(`Location update from ${data.userId}: ${JSON.stringify(data.location)}`);
    
    // In production, emit to sender/receiver only
    client.broadcast.emit('locationUpdate', {
      userId: data.userId,
      location: data.location,
    });
  }

  notifyParcelMatched(userId: string, parcel: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('parcelMatched', {
        message: 'New parcel matched to your route',
        parcel,
      });
    }
  }

  notifyParcelAccepted(userId: string, parcel: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('parcelAccepted', {
        message: 'Your parcel has been accepted',
        parcel,
      });
    }
  }

  notifyPickupConfirmed(userId: string, parcel: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('pickupConfirmed', {
        message: 'Parcel picked up successfully',
        parcel,
      });
    }
  }

  notifyDeliveryCompleted(userId: string, parcel: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('deliveryCompleted', {
        message: 'Parcel delivered successfully',
        parcel,
      });
    }
  }

  broadcastToUser(userId: string, event: string, data: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit(event, data);
    }
  }
}
