"use client";

import { FieldValues } from "react-hook-form";
import { SelectOption, TypeInputProps } from "@/lib/types/fields.type";
import FormController from "./form-controller";
import FieldError from "./field-error";
import { Label } from "../ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";



interface SelectTypeInputProps<T extends FieldValues> extends TypeInputProps<T> {
    options?: SelectOption[];
}

export default function SelectTypeInput<T extends FieldValues>({
    label,
    form,
    name,
    placeholder,
    options = [],
    required,
}: SelectTypeInputProps<T>) {
    return (
        <div className="w-full flex flex-col gap-2">
            <Label>{label}{required && <span className="text-red-500">*</span>}</Label>
            <FormController form={form} name={name}>
                {(field) => (
                    <Select
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        defaultValue={options.length > 0 ? options[0].value : ""}
                    >
                        <SelectTrigger className="w-full py-5">
                            <SelectValue placeholder={placeholder} />
                        </SelectTrigger>
                        <SelectContent className="bg-card">
                            {options.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </FormController>
            <FieldError form={form} name={name} />
        </div>
    );
}