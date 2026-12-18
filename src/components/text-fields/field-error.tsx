import { FieldErrorProps } from "@/lib/types/fields.type";
import { FieldValues } from "react-hook-form";

export default function FieldError<T extends FieldValues>({ form, name }: FieldErrorProps<T>) {
  return (
    <p className="text-sm text-red-600">
      {form.formState.errors[name]?.message as string}
    </p>
  );
}