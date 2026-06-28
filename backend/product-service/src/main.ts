import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  // Creates a Hybrid app — both HTTP (REST) and TCP (Microservice) together
  const app = await NestFactory.create(AppModule);

  // Allow requests from frontend (Next.js)
  app.enableCors({ origin: '*' });

  // Auto-validate all incoming request bodies
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Connect TCP microservice so Order Service can talk to us
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: 3001,   // Order Service will connect here
    },
  });

  // Swagger API docs setup
  const config = new DocumentBuilder()
    .setTitle('Product Service API')
    .setDescription('Manages products — create, update, stock control')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Start both HTTP and TCP listeners
  await app.startAllMicroservices();
  await app.listen(3000);

  console.log('🚀 Product Service HTTP  → http://localhost:3000');
  console.log('🔌 Product Service TCP   → localhost:3001');
  console.log('📖 Swagger Docs          → http://localhost:3000/api/docs');
}

bootstrap();