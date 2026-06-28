const PRODUCT_API = "http://localhost:3000/products";
const ORDER_API = "http://localhost:4000/orders";

/* ============================
   PRODUCT APIs
============================ */

export async function getProducts() {
  const response = await fetch(PRODUCT_API, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}

export async function getProduct(id: string) {
  const response = await fetch(`${PRODUCT_API}/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch product");
  }

  return response.json();
}

export async function createProduct(product: any) {
  const response = await fetch(PRODUCT_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });

  if (!response.ok) {
    throw new Error("Failed to create product");
  }

  return response.json();
}

export async function updateProduct(id: string, product: any) {
  const response = await fetch(`${PRODUCT_API}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });

  if (!response.ok) {
    throw new Error("Failed to update product");
  }

  return response.json();
}

export async function deleteProduct(id: string) {
  const response = await fetch(`${PRODUCT_API}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete product");
  }

  return response.json();
}

/* ============================
   ORDER APIs
============================ */

export async function getOrders() {
  const response = await fetch(ORDER_API, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch orders");
  }

  return response.json();
}

export async function getOrder(id: string) {
  const response = await fetch(`${ORDER_API}/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch order");
  }

  return response.json();
}

export async function createOrder(order: any) {
  const response = await fetch(ORDER_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(order),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Create order error:", errorData);
    throw new Error(`Failed to create order: ${response.status} - ${errorData}`);
  }

  return response.json();
}

export async function updateOrder(id: string, order: any) {
  const response = await fetch(`${ORDER_API}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(order),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Update order error:", errorData);
    throw new Error(`Failed to update order: ${response.status} - ${errorData}`);
  }

  return response.json();
}

export async function deleteOrder(id: string) {
  const response = await fetch(`${ORDER_API}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete order");
  }

  return response.json();
}