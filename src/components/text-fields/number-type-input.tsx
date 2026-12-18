import { Input } from "../ui/form";
import { Label } from "../ui/label";
import FieldError from "./field-error";
import { FieldValues } from "react-hook-form";
import FormController from "./form-controller";
import { TypeInputProps } from "@/lib/types/fields.type";

export default function NumberTypeInput<T extends FieldValues>({ label, form, name, placeholder, required }: TypeInputProps<T>) {

    return (
        <div className="w-full flex flex-col gap-2">
            <Label>{label}{required && <span className="text-red-500">*</span>}</Label>
            <FormController form={form} name={name}>
                {(field) => (
                    <Input
                        {...field}
                        type="number"
                        inputMode="decimal"
                        placeholder={placeholder}
                        value={field.value ?? ""}
                        onKeyDown={(e) => {
                            if (["e", "E", "+", "-"].includes(e.key)) {
                                e.preventDefault();
                            }
                        }}
                        onChange={(e) => {
                            const raw = e.target.value;
                            field.onChange(raw === "" ? undefined : Number(raw));
                        }}
                    />
                )}
            </FormController>
            <FieldError form={form} name={name} />
        </div>
    )
}