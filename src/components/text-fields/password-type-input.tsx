import FieldError from "./field-error";
import { FieldValues } from "react-hook-form";
import FormController from "./form-controller";
import { TypeInputProps } from "@/lib/types/fields.type";
import { Label } from "../ui/label";
import { InputPassword } from "./input-password";

export default function PasswordTypeInput<T extends FieldValues>({ form, name, label, placeholder, required }: TypeInputProps<T>) {

    return (
        <div className="w-full flex flex-col gap-2">
               <Label>{label}{required && <span className="text-red-500">*</span>}</Label>
            <FormController form={form} name={name}>
                {(field) => (
                    <InputPassword {...field} placeholder={placeholder} />
                )}
            </FormController>
            <FieldError form={form} name={name} />
        </div>
    )
}