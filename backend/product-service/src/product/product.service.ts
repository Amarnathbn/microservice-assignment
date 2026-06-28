import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Product } from './product.entity';
import { CreateProductDto, UpdateProductDto } from './product.dto';

@Injectable()
export class ProductService {
  // In-memory store (replace with DB in production)
  private products: Map<string, Product> = new Map();

  constructor() {
    this.seedProducts();
  }

  // ─── Seed some default products on startup ───────────────────────
  private seedProducts() {
    const seeds: CreateProductDto[] = [
      {
        name: 'Wireless Headphones',
        description: 'Sony WH-1000XM5 noise-cancelling headphones',
        price: 299.99,
        stock: 50,
        category: 'Electronics',
        sku: 'SONY-WH1000XM5',
      },
      {
        name: 'Mechanical Keyboard',
        description: 'Keychron K2 wireless mechanical keyboard',
        price: 89.99,
        stock: 30,
        category: 'Electronics',
        sku: 'KEYCHRON-K2',
      },
      {
        name: 'Standing Desk',
        description: 'Ergonomic motorized standing desk',
        price: 499.99,
        stock: 15,
        category: 'Furniture',
        sku: 'DESK-ERGO-01',
      },
    ];
    seeds.forEach((s) => this.create(s));
  }

  // ─── Get all active products ──────────────────────────────────────
  async findAll(): Promise<Product[]> {
    return Array.from(this.products.values()).filter((p) => p.isActive);
  }

  // ─── Get single product by ID ─────────────────────────────────────
  async findById(id: string): Promise<Product> {
    const product = this.products.get(id);
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  // ─── Get multiple products by IDs (used by Order Service) ────────
  async findByIds(ids: string[]): Promise<Product[]> {
    return ids.map((id) => {
      const product = this.products.get(id);
      if (!product) {
        throw new NotFoundException(`Product with ID "${id}" not found`);
      }
      return product;
    });
  }

  // ─── Create a new product ─────────────────────────────────────────
  async create(dto: CreateProductDto): Promise<Product> {
    // Check SKU is unique
    const existing = Array.from(this.products.values()).find(
      (p) => p.sku === dto.sku,
    );
    if (existing) {
      throw new ConflictException(
        `Product with SKU "${dto.sku}" already exists`,
      );
    }

    const product: Product = {
      id: uuidv4(),
      ...dto,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.products.set(product.id, product);
    return product;
  }

  // ─── Update an existing product ───────────────────────────────────
  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findById(id);

    // If SKU is being changed, check new SKU is not taken
    if (dto.sku && dto.sku !== product.sku) {
      const skuExists = Array.from(this.products.values()).find(
        (p) => p.sku === dto.sku && p.id !== id,
      );
      if (skuExists) {
        throw new ConflictException(`SKU "${dto.sku}" already in use`);
      }
    }

    const updated: Product = {
      ...product,
      ...dto,
      updatedAt: new Date(),
    };

    this.products.set(id, updated);
    return updated;
  }

  // ─── Soft delete a product ────────────────────────────────────────
  async remove(id: string): Promise<{ message: string }> {
    const product = await this.findById(id);

    // Soft delete — keep data but mark inactive
    this.products.set(id, {
      ...product,
      isActive: false,
      updatedAt: new Date(),
    });

    return { message: `Product "${product.name}" deleted successfully` };
  }

  // ─── Decrement stock when order is placed ─────────────────────────
  async decrementStock(id: string, quantity: number): Promise<Product> {
    const product = await this.findById(id);

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${quantity}`,
      );
    }

    const updated = {
      ...product,
      stock: product.stock - quantity,
      updatedAt: new Date(),
    };

    this.products.set(id, updated);
    return updated;
  }

  // ─── Restore stock when order is cancelled ────────────────────────
  async restoreStock(id: string, quantity: number): Promise<Product> {
    const product = await this.findById(id);

    const updated = {
      ...product,
      stock: product.stock + quantity,
      updatedAt: new Date(),
    };

    this.products.set(id, updated);
    return updated;
  }

  // ─── Validate products for Order Service ─────────────────────────
  async validateProducts(
    items: { productId: string; quantity: number }[],
  ): Promise<
    { product: Product; available: boolean; requested: number }[]
  > {
    return Promise.all(
      items.map(async (item) => {
        const product = await this.findById(item.productId);
        return {
          product,
          available: product.stock >= item.quantity,
          requested: item.quantity,
        };
      }),
    );
  }
}