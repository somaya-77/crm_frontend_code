
import { UseFormReturn, FieldValues, Path, ControllerRenderProps } from "react-hook-form";
import { ReactElement } from "react";

export type FieldErrorProps<T extends FieldValues> = {
    form: UseFormReturn<T>;
    name: Path<T>;
};

export type FormControllerProps<T extends FieldValues> = {
    form: UseFormReturn<T>;
    name: Path<T>;
    children: (field: ControllerRenderProps<T, Path<T>>) => ReactElement;

};

export interface SelectOption {
    label: string;
    value: string;
}
export interface TypeInputProps<T extends FieldValues> {
    form: UseFormReturn<T>;
    name: Path<T>;
    placeholder?: string;
    label?: string;
    type?: string;
    options?: SelectOption[];
    required?: boolean;
}