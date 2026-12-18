import { Label } from "../ui/label";
import FieldError from "./field-error";
import { FieldValues } from "react-hook-form";
import FormController from "./form-controller";
import { PhoneInput } from "react-international-phone";
import { TypeInputProps } from "@/lib/types/fields.type";
import "react-international-phone/style.css";

export default function PhoneTypeInput<T extends FieldValues>({ form, name, label, required }: TypeInputProps<T>) {
    return (
        <div className="flex w-full flex-col gap-2">
               <Label>{label}{required && <span className="text-red-500">*</span>}</Label>
            <FormController form={form} name={name}>
                {(field) => (
                    // Phone numbers are always LTR, even inside the Arabic layout
                    <div dir="ltr">
                        <PhoneInput
                            defaultCountry="eg"
                            value={field.value}
                            onChange={field.onChange}
                            className="phone-input"
                        />
                    </div>
                )}
            </FormController>
            <FieldError form={form} name={name} />
        </div>
    );
}