"use client";

import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  IconButton,
  Snackbar,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { getProducts, getOrders, createOrder, updateOrder, deleteOrder } from "@/lib/api";

export default function OrdersPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    productId: "",
    quantity: 1,
    status: "PENDING",
  });

  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  async function loadProducts() {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to load products", "error");
    }
  }

  async function loadOrders() {
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to load orders", "error");
    }
  }

  function showSnackbar(message: string, severity: "success" | "error") {
    setSnackbar({ open: true, message, severity });
  }

  function handleOpenCreate() {
    setIsEditing(false);
    setEditingId(null);
    resetForm();
    setOpen(true);
  }

  function handleOpenEdit(order: any) {
    setIsEditing(true);
    setEditingId(order.id);

    setForm({
      customerName: order.customerName || "",
      customerEmail: order.customerEmail || "",
      productId: String(order.items?.[0]?.productId || ""),
      quantity: order.items?.[0]?.quantity || 1,
      status: order.status || "PENDING",
    });
    setOpen(true);
  }

  function resetForm() {
    setForm({
      customerName: "",
      customerEmail: "",
      productId: "",
      quantity: 1,
      status: "PENDING",
    });
    setIsEditing(false);
    setEditingId(null);
  }

  async function handleSave() {
    if (!form.customerName || !form.customerEmail || !form.productId) {
      showSnackbar("Please fill all required fields", "error");
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        items: [
          {
            productId: Number(form.productId),
            quantity: Number(form.quantity),
          },
        ],
        status: form.status,
      };

      if (isEditing && editingId) {
        await updateOrder(String(editingId), orderData);
        showSnackbar("Order updated successfully", "success");
      } else {
        await createOrder(orderData);
        showSnackbar("Order created successfully", "success");
      }

      setOpen(false);
      resetForm();
      await loadOrders();
    } catch (error) {
      console.error(error);
      showSnackbar("Something went wrong. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string | number) {
    if (!confirm("Are you sure you want to delete this order?")) return;

    try {
      await deleteOrder(String(id));
      showSnackbar("Order deleted successfully", "success");
      await loadOrders();
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to delete order", "error");
    }
  }

  const isFormValid = !!form.customerName && !!form.customerEmail && !!form.productId;

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Stack direction="row" sx={{ mb: 3, justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h4">Order Management</Typography>
        <Button variant="contained" onClick={handleOpenCreate}>
          Create Order
        </Button>
      </Stack>

      {/* Orders Table */}
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Total</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.customerName}</TableCell>
                <TableCell>{order.customerEmail}</TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{
                      display: "inline-block",
                      px: 2,
                      py: 0.5,
                      borderRadius: 1,
                      bgcolor:
                        order.status === "Delivered"
                          ? "#d4edda"
                          : order.status === "Pending"
                          ? "#fff3cd"
                          : "#f8d7da",
                      color:
                        order.status === "Delivered"
                          ? "#155724"
                          : order.status === "Pending"
                          ? "#856404"
                          : "#721c24",
                    }}
                  >
                    {order.status}
                  </Typography>
                </TableCell>
                <TableCell>₹{order.totalAmount || "—"}</TableCell>
                <TableCell align="center">
                  <IconButton color="primary" onClick={() => handleOpenEdit(order)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDelete(order.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      {/* Create / Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{isEditing ? "Edit Order" : "Create New Order"}</DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Customer Name *"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              required
            />

            <TextField
              fullWidth
              label="Customer Email *"
              type="email"
              value={form.customerEmail}
              onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              required
            />

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth sx={{ flex: 1 }}>
                <InputLabel>Product *</InputLabel>
                <Select
                  value={form.productId}
                  label="Product *"
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                >
                  {products.map((product) => (
                    <MenuItem key={product.id} value={product.id}>
                      {product.name} (₹{product.price})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                type="number"
                label="Quantity"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                slotProps={{ htmlInput: { min: 1 } }}
                sx={{ flex: 0.6 }}
              />
            </Stack>

            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={form.status}
                label="Status"
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <MenuItem value="PENDING">Pending</MenuItem>
                <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                <MenuItem value="PROCESSING">Processing</MenuItem>
                <MenuItem value="SHIPPED">Shipped</MenuItem>
                <MenuItem value="DELIVERED">Delivered</MenuItem>
                <MenuItem value="CANCELLED">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setOpen(false);
              resetForm();
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!isFormValid || loading}
          >
            {loading ? "Saving..." : isEditing ? "Update Order" : "Create Order"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}