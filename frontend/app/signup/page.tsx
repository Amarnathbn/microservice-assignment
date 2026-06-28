"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
} from "@mui/material";

import DynamicField from "@/components/DynamicField";
import { formConfig } from "@/lib/formConfig";

export default function SignupPage() {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  // Load saved data from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("signup");

    if (savedData) {
      reset(JSON.parse(savedData));
    } else {
      const defaults: any = {};

      formConfig.data.forEach((field) => {
        defaults[field.name] = field.defaultValue;
      });

      reset(defaults);
    }
  }, [reset]);

  const onSubmit = (data: any) => {
    localStorage.setItem("signup", JSON.stringify(data));

    alert("Signup data saved successfully!");

    console.log(data);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={4} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Signup Form
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
        >
          {formConfig.data.map((field) => (
            <DynamicField
              key={field.id}
              field={field}
              control={control}
              errors={errors}
            />
          ))}

          <Button
            fullWidth
            variant="contained"
            type="submit"
            sx={{ mt: 3 }}
          >
            Submit
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}