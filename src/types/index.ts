export interface UserData {
  email: string;
  name?: string;
  surname?: string;
  userId?: string; // Add document ID
}

export interface Place {
  id: number;
  name: string;
  type: 'restoran' | 'kafe' | 'bar';
  address: string;
  lat: number;
  lng: number;
}

export interface User {
  email: string;
  password: string;
}

export type Screen = 'login' | 'register' | 'main' | 'events' | 'account' | 'friends';