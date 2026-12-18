import { z } from "zod";

export const InvoiceSchema = z.object({
    customerId: z.string().min(1, "Customer is required"),
    description: z
        .string()
        .min(2, "Description must be at least 2 characters")
        .max(255, "Description is too long"),
    qty: z.number({ error: "Quantity must be a number" })
        .int("Quantity must be an integer")
        .min(1, "Quantity must be at least 1"),
    price: z.number({ error: "Price must be a number" })
        .min(0, "Price must be 0 or greater"),
    status: z.enum(["DRAFT", "SENT", "PAID"]),
});


export const InvoiceDefaultValues: InvoiceFormValues = {
    customerId: "",
    description: "",
    qty: 1,
    price: 0,
    status: "SENT",
};


export type InvoiceFormValues = z.infer<typeof InvoiceSchema>;