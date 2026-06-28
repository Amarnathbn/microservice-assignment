import {
  Injectable,
  NotFoundException,
  BadRequestException,
  OnModuleInit,
  Inject,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { Order, OrderItem, OrderStatus } from './order.entity';
import { CreateOrderDto, UpdateOrderDto } from './order.dto';

@Injectable()
export class OrderService implements OnModuleInit {
  // In-memory store
  private orders: Map<string, Order> = new Map();

  constructor(
    @Inject('PRODUCT_SERVICE') private readonly productClient: ClientProxy,
  ) {}

  // Connect to Product Service TCP on startup
  async onModuleInit() {
    await this.productClient.connect();
  }

  // ─── Get all orders ───────────────────────────────────────────────
  async findAll(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  // ─── Get single order by ID ───────────────────────────────────────
  async findById(id: string): Promise<Order> {
    const order = this.orders.get(id);
    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }
    return order;
  }

  // ─── Get all orders for a customer ───────────────────────────────
  async findByCustomer(customerId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(
      (o) => o.customerId === customerId,
    );
  }

  // ─── Create a new order ───────────────────────────────────────────
  async create(dto: CreateOrderDto): Promise<Order> {

    // Step 1: Ask Product Service to validate stock via TCP
    const validationPayload = dto.items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
    }));

    let validatedProducts: Array<{
      product: { id: string; name: string; price: number; stock: number };
      available: boolean;
      requested: number;
    }>;

    try {
      validatedProducts = await firstValueFrom(
        this.productClient.send({ cmd: 'validate_products' }, validationPayload),
      );
    } catch (err: any) {
      throw new BadRequestException(
        `Product validation failed: ${err.message || 'Unknown error'}`,
      );
    }

    // Step 2: Check all products have enough stock
    const unavailable = validatedProducts.filter((v) => !v.available);
    if (unavailable.length > 0) {
      const details = unavailable
        .map(
          (u) =>
            `"${u.product.name}" (requested: ${u.requested}, available: ${u.product.stock})`,
        )
        .join(', ');
      throw new BadRequestException(`Insufficient stock for: ${details}`);
    }

    // Step 3: Build order items with price from Product Service
    const orderItems: OrderItem[] = validatedProducts.map((v, idx) => ({
      productId: v.product.id,
      productName: v.product.name,
      quantity: dto.items[idx].quantity,
      unitPrice: v.product.price,
      totalPrice: parseFloat(
        (v.product.price * dto.items[idx].quantity).toFixed(2),
      ),
    }));

    // Step 4: Calculate total amount
    const totalAmount = parseFloat(
      orderItems
        .reduce((sum, item) => sum + item.totalPrice, 0)
        .toFixed(2),
    );

    // Step 5: Decrement stock in Product Service via TCP
    await Promise.all(
      dto.items.map((item) =>
        firstValueFrom(
          this.productClient.send(
            { cmd: 'decrement_stock' },
            { productId: item.productId, quantity: item.quantity },
          ),
        ),
      ),
    );

    // Step 6: Save the order
    const order: Order = {
      id: uuidv4(),
      customerId: dto.customerId,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      items: orderItems,
      totalAmount,
      status: OrderStatus.PENDING,
      shippingAddress: dto.shippingAddress,
      notes: dto.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.orders.set(order.id, order);
    return order;
  }

  // ─── Update order status or details ──────────────────────────────
  async updateOrder(id: string, dto: UpdateOrderDto): Promise<Order> {
    const order = await this.findById(id);

    // Cannot update delivered or cancelled orders
    if (
      order.status === OrderStatus.DELIVERED ||
      order.status === OrderStatus.CANCELLED
    ) {
      throw new BadRequestException(
        `Cannot update an order with status "${order.status}"`,
      );
    }

    if (dto.status === OrderStatus.CANCELLED ) {
      // restore stock / release inventory
      await Promise.all(
        order.items.map((item) =>
          firstValueFrom(
            this.productClient.send(
              { cmd: 'restore_stock' },
              { productId: item.productId, quantity: item.quantity },
            ),
          ),
        ),
      );
    }

    const updated: Order = {
      ...order,
      ...dto,
      updatedAt: new Date(),
    };

    this.orders.set(id, updated);
    return updated;
  }

  // ─── Cancel an order ──────────────────────────────────────────────
  async cancelOrder(id: string): Promise<Order> {
    return this.updateOrder(id, { status: OrderStatus.CANCELLED });
  }

  // ─── Delete an order ──────────────────────────────────────────────
  async remove(id: string): Promise<{ message: string }> {
    const order = await this.findById(id);

    // Cancel first to restore stock if needed
    if (
      ![OrderStatus.CANCELLED, OrderStatus.DELIVERED].includes(order.status)
    ) {
      await this.cancelOrder(id);
    }

    this.orders.delete(id);
    return { message: `Order "${id}" deleted successfully` };
  }

  // ─── Get all orders with extra details ───────────────────────────
  async findAllWithDetails(): Promise<any[]> {
    const orders = await this.findAll();
    return orders.map((order) => ({
      ...order,
      itemCount: order.items.length,
      formattedTotal: `$${order.totalAmount.toFixed(2)}`,
    }));
  }
}