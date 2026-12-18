"use client";

import { FormControllerProps } from "@/lib/types/fields.type";
import { Controller, FieldValues } from "react-hook-form";


export default function FormController<T extends FieldValues>({
    form,
    name,
    children
}: FormControllerProps<T>) {
    return (
        <Controller
            control={form.control}
            name={name}
            render={({ field }) => children(field)}
        />
    );
}