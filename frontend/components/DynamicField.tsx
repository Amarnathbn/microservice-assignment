"use client";

import {
  Controller,
  Control,
  FieldErrors,
} from "react-hook-form";

import {
  TextField,
  MenuItem,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";

import { FormField } from "@/types/form";

interface DynamicFieldProps {
  field: FormField;
  control: Control<any>;
  errors: FieldErrors<any>;
}

export default function DynamicField({
  field,
  control,
  errors,
}: DynamicFieldProps) {
  const fieldName = field.name;

  switch (field.fieldType) {
    case "TEXT":
      return (
        <Controller
          name={fieldName}
          control={control}
          defaultValue={field.defaultValue}
          rules={{
            required: field.required
              ? `${field.name} is required`
              : false,
            minLength: field.minLength
              ? {
                  value: field.minLength,
                  message: `Minimum ${field.minLength} characters`,
                }
              : undefined,
            maxLength: field.maxLength
              ? {
                  value: field.maxLength,
                  message: `Maximum ${field.maxLength} characters`,
                }
              : undefined,
          }}
          render={({ field: controllerField }) => (
            <TextField
              {...controllerField}
              fullWidth
              margin="normal"
              label={field.name}
              error={!!errors[fieldName]}
              helperText={
                errors[fieldName]
                  ? String(errors[fieldName]?.message)
                  : ""
              }
            />
          )}
        />
      );

    case "LIST":
      return (
        <Controller
          name={fieldName}
          control={control}
          defaultValue={field.defaultValue}
          rules={{
            required: field.required
              ? `${field.name} is required`
              : false,
          }}
          render={({ field: controllerField }) => (
            <TextField
              {...controllerField}
              select
              fullWidth
              margin="normal"
              label={field.name}
              error={!!errors[fieldName]}
              helperText={
                errors[fieldName]
                  ? String(errors[fieldName]?.message)
                  : ""
              }
            >
              {field.listOfValues1?.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      );

    case "RADIO":
      return (
        <Controller
          name={fieldName}
          control={control}
          defaultValue={field.defaultValue}
          rules={{
            required: field.required
              ? `${field.name} is required`
              : false,
          }}
          render={({ field: controllerField }) => (
            <FormControl margin="normal">
              <FormLabel>{field.name}</FormLabel>

              <RadioGroup {...controllerField}>
                {field.listOfValues1?.map((option) => (
                  <FormControlLabel
                    key={option}
                    value={option}
                    control={<Radio />}
                    label={option}
                  />
                ))}
              </RadioGroup>

              {errors[fieldName] && (
                <p style={{ color: "red", fontSize: 12 }}>
                  {String(errors[fieldName]?.message)}
                </p>
              )}
            </FormControl>
          )}
        />
      );

    default:
      return null;
  }
}