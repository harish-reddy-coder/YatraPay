import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import toast from 'react-hot-toast';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

export const useWebSocket = (userId: string | null) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!userId) return;

    const newSocket = io(WS_URL);

    newSocket.on('connect', () => {
      console.log('WebSocket connected');
      newSocket.emit('register', { userId });
    });

    newSocket.on('parcelMatched', (data) => {
      toast.success('New parcel matched to your route!');
      console.log('Parcel matched:', data);
    });

    newSocket.on('parcelAccepted', (data) => {
      toast.success('Your parcel has been accepted!');
      console.log('Parcel accepted:', data);
    });

    newSocket.on('pickupConfirmed', (data) => {
      toast.success('Parcel picked up successfully!');
      console.log('Pickup confirmed:', data);
    });

    newSocket.on('deliveryCompleted', (data) => {
      toast.success('Parcel delivered successfully!');
      console.log('Delivery completed:', data);
    });

    newSocket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [userId]);

  return socket;
};
