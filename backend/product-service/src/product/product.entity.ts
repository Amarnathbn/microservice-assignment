export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  sku: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}