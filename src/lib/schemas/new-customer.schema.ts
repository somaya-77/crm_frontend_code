import { z } from "zod";

export const CustomerSchema = z.object({
    fullName: z.string().min(2, "Name must be at least 2 characters"),
    phone: z.string().min(6, "Phone must be at least 6 characters"),
    email: z.email("Invalid email address").optional().or(z.literal("")),
    company: z.string().optional(),
    city: z.string().optional(),
    openingBalance: z.number().min(0, "Must be 0 or more"),
    assignedAgentId: z.string().optional(),
    customFields: z.record(z.string(), z.any()).optional(), 
});

export const CustomerDefaultValues: CustomerFormValues = {
    fullName: "",
    phone: "",
    email: "",
    company: "",
    city: "",
    openingBalance: 0,
    assignedAgentId: "",
    customFields: {},
};

export type CustomerFormValues = z.infer<typeof CustomerSchema>;