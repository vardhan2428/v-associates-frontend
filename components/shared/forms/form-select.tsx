"use client";

import { useId } from "react";
import { Select, type SelectOption } from "@/components/ui/select";

export type { SelectOption };

interface FormSelectProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  required?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  error?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  triggerClassName?: string;
}

export default function FormSelect({
  id,
  name,
  label,
  value,
  options,
  onChange,
  placeholder,
  ariaLabel,
  required = false,
  disabled = false,
  searchable = false,
  clearable = false,
  error,
  size = "md",
  className,
  triggerClassName,
}: FormSelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const labelId = label ? `${selectId}-label` : undefined;

  return (
    <div className={label ? "space-y-2" : undefined}>
      {label && (
        <label
          id={labelId}
          htmlFor={selectId}
          className="block text-sm font-medium text-foreground"
        >
          {label}
          {required && <span className="ml-1 text-destructive">*</span>}
        </label>
      )}

      <Select
        id={selectId}
        name={name}
        value={value}
        options={options}
        onChange={onChange}
        placeholder={
          placeholder ||
          (label ? `Select ${label.toLowerCase()}` : "Select an option")
        }
        ariaLabel={label ? undefined : ariaLabel}
        ariaLabelledBy={labelId}
        disabled={disabled}
        searchable={searchable}
        clearable={clearable}
        error={error}
        size={size}
        className={className}
        triggerClassName={triggerClassName}
      />

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
