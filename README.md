# Microservice Assignment

## Overview

This project is a microservice-based application built using **NestJS** for the backend and **Next.js** with **TypeScript** for the frontend.

The application consists of two independent microservices:

* **Product Service**
* **Order Service**

The frontend provides:

* Dynamic Signup Form
* Product Management (CRUD)
* Order Management (CRUD)

---

## Tech Stack

### Backend

* NestJS
* TypeScript
* REST APIs
* NestJS Microservices (TCP)
* TypeORM
* SQLite/PostgreSQL (depending on your setup)

### Frontend

* Next.js
* TypeScript
* Material UI
* React Hook Form

---

# Project Structure

```
microservice-assignment/

backend/
│
├── product-service/


frontend/
│
├── app/
├── components/
├── lib/
├── types/

order-service/
├── order-service/
README.md
```

---

# Features

## Backend

### Product Service

* Create Product
* View Products
* Update Product
* Delete Product

### Order Service

* Create Order
* View Orders
* Update Order
* Delete Order

### Microservice Communication

* Order Service communicates with Product Service before creating an order.
* Product information is validated before order creation.

---

## Frontend

### Dynamic Signup Form

The signup form is generated dynamically from JSON configuration.

Supported field types:

* TEXT
* LIST
* RADIO

Features:

* Dynamic labels
* Required/Optional fields
* Default values
* Validation using React Hook Form
* Local Storage persistence

---

### Product Management

* View Products
* Create Product
* Edit Product
* Delete Product

---

### Order Management

* View Orders
* Create Order
* Edit Order
* Delete Order

---

# Installation

## Clone Repository

```bash
git clone <your-github-repository-url>
```

---

## Backend

Open two terminals.

### Product Service

```bash
cd backend/product-service

npm install

npm run start:dev
```

Runs on

```
http://localhost:3000
```

---

### Order Service

```bash
cd backend/order-service

npm install

npm run start:dev
```

Runs on

```
http://localhost:4000
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

Open

```
http://localhost:3002
```

---

# Pages

```
/signup

/products

/orders
```

---

# API Endpoints

## Products

```
GET /products

GET /products/:id

POST /products

PUT /products/:id

DELETE /products/:id
```

---

## Orders

```
GET /orders

GET /orders/:id

POST /orders

PUT /orders/:id

DELETE /orders/:id
```

---

# Assignment Requirements Covered

* NestJS Microservices
* Product CRUD
* Order CRUD
* Inter-service Communication
* Dynamic Form Rendering
* React Hook Form Validation
* Material UI
* Responsive Design
* Local Storage Persistence

---

# Screenshots

Add screenshots here before submission.

Example:

```
screenshots/

signup.png

products.png

orders.png
```

---

# Author

Amarnath
