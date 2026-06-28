import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto, UpdateOrderDto } from './order.dto';

@ApiTags('Orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // ─── Get all orders ───────────────────────────────────────────────
  @Get()
  @ApiOperation({ summary: 'Get all orders with product details' })
  @ApiResponse({ status: 200, description: 'All orders returned' })
  findAll() {
    return this.orderService.findAllWithDetails();
  }

  // ─── Get orders by customer ───────────────────────────────────────
  @Get('customer/:customerId')
  @ApiOperation({ summary: 'Get all orders for a specific customer' })
  @ApiParam({ name: 'customerId', description: 'Customer ID' })
  @ApiResponse({ status: 200, description: 'Customer orders returned' })
  findByCustomer(@Param('customerId') customerId: string) {
    return this.orderService.findByCustomer(customerId);
  }

  // ─── Get single order ─────────────────────────────────────────────
  @Get(':id')
  @ApiOperation({ summary: 'Get a single order by ID' })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  @ApiResponse({ status: 200, description: 'Order found' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  findOne(@Param('id') id: string) {
    return this.orderService.findById(id);
  }

  // ─── Create order ─────────────────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new order',
    description:
      'Validates stock with Product Service → decrements stock → saves order',
  })
  @ApiResponse({ status: 201, description: 'Order created successfully' })
  @ApiResponse({ status: 400, description: 'Insufficient stock' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create(dto);
  }

  // ─── Update order ─────────────────────────────────────────────────
  @Put(':id')
  @ApiOperation({ summary: 'Update order status or details' })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  @ApiResponse({ status: 200, description: 'Order updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot update terminal order' })
  update(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return this.orderService.updateOrder(id, dto);
  }

  // ─── Cancel order ─────────────────────────────────────────────────
  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel order and restore product stock' })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  @ApiResponse({ status: 200, description: 'Order cancelled, stock restored' })
  cancel(@Param('id') id: string) {
    return this.orderService.cancelOrder(id);
  }

  // ─── Delete order ─────────────────────────────────────────────────
  @Delete(':id')
  @ApiOperation({ summary: 'Delete an order' })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  @ApiResponse({ status: 200, description: 'Order deleted successfully' })
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }
}