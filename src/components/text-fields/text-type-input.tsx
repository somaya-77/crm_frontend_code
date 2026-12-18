
import { TypeInputProps } from "@/lib/types/fields.type";
import { FieldValues } from "react-hook-form";
import FormController from "./form-controller";
import FieldError from "./field-error";
import { Label } from "../ui/label";
import { Input } from "../ui/form";



export default function TextTypeInput<T extends FieldValues>({ label, form, name, placeholder, required }: TypeInputProps<T>) {

    return (
        <div className="w-full flex flex-col gap-2">
            <Label>{label}{required && <span className="text-red-500">*</span>}</Label>
            <FormController form={form} name={name}>
                {(field) => (
                    <Input {...field} placeholder={placeholder}
                    />)}
            </FormController>
            <FieldError form={form} name={name} />
        </div>
    )
}