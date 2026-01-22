export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  image?: string;
}

export interface CartItem {
  id: string;
  quantity: number;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}