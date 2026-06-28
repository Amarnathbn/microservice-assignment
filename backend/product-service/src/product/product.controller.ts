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
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto } from './product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  // ─── REST Endpoints (HTTP) ────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'Get all active products' })
  @ApiResponse({ status: 200, description: 'List of all products returned' })
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single product by ID' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, description: 'Product found' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  findOne(@Param('id') id: string) {
    return this.productService.findById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created successfully' })
  @ApiResponse({ status: 409, description: 'SKU already exists' })
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an existing product' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, description: 'Product updated successfully' })
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a product' })
  @ApiParam({ name: 'id', description: 'Product UUID' })
  @ApiResponse({ status: 200, description: 'Product deleted successfully' })
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }

  // ─── Microservice Endpoints (TCP) ─────────────────────────────────

  @MessagePattern({ cmd: 'get_product' })
  async getProduct(@Payload() id: string) {
    return this.productService.findById(id);
  }

  @MessagePattern({ cmd: 'get_products_by_ids' })
  async getProductsByIds(@Payload() ids: string[]) {
    return this.productService.findByIds(ids);
  }

  @MessagePattern({ cmd: 'decrement_stock' })
  async decrementStock(
    @Payload() data: { productId: string; quantity: number },
  ) {
    return this.productService.decrementStock(data.productId, data.quantity);
  }

  @MessagePattern({ cmd: 'restore_stock' })
  async restoreStock(
    @Payload() data: { productId: string; quantity: number },
  ) {
    return this.productService.restoreStock(data.productId, data.quantity);
  }

  @MessagePattern({ cmd: 'validate_products' })
  async validateProducts(
    @Payload() items: { productId: string; quantity: number }[],
  ) {
    return this.productService.validateProducts(items);
  }
}