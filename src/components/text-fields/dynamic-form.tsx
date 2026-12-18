'use client';
// Imports
import OTPTypeInput from "./otp-type-input";
import { FieldValues } from "react-hook-form";
import TextTypeInput from "./text-type-input";
import PhoneTypeInput from "./phone-type-input";
import NumberTypeInput from "./number-type-input";
import PasswordTypeInput from "./password-type-input";
import { TypeInputProps } from "@/lib/types/fields.type";
import SelectTypeInput from "./select-type-input";
import TextTypeTextarea from "./text-type-textarea";

export default function DynamicForm<T extends FieldValues>({ form, name, placeholder, label, type, options, required }: TypeInputProps<T>) {

    const labelText = label || "";

    switch (type) {
        case "text":
            return <TextTypeInput<T> label={labelText} form={form} name={name} placeholder={placeholder} required={required} />

        case "number":
            return <NumberTypeInput<T> label={labelText} form={form} name={name} placeholder={placeholder} required={required} />

        case "textarea":
            return <TextTypeTextarea<T> label={labelText} form={form} name={name} placeholder={placeholder} required={required} />

        case "password":
            return <PasswordTypeInput<T> label={labelText} form={form} name={name} placeholder={placeholder} required={required} />

        case "phone":
            return <PhoneTypeInput<T> label={labelText} form={form} name={name} required={required} />

        case "otp":
            return <OTPTypeInput<T> form={form} name={name} />

        case "select":
            return <SelectTypeInput<T> label={labelText} form={form} name={name} placeholder={placeholder} options={options} required={required} />

        default:
            return null;
    }
}



