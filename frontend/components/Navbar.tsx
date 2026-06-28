"use client";

import Link from "next/link";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Microservice Assignment
        </Typography>

        <Button color="inherit" component={Link} href="/signup">
          Signup
        </Button>

        <Button color="inherit" component={Link} href="/products">
          Products
        </Button>

        <Button color="inherit" component={Link} href="/orders">
          Orders
        </Button>
      </Toolbar>
    </AppBar>
  );
}