import { z } from "zod";

export const UserSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").max(100, "Name must be less than 100 characters"),
    email: z.email("Invalid email address").min(1),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
            /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[#?!@$%^&*-]).+$/,
            "Password must contain uppercase, lowercase, number, and special character"
        ),
    role: z.enum(["AGENT", "MANAGER", "COMPANY_ADMIN"]),
    managerId: z.string().optional().or(z.literal("")),

});

export const UserDefaultValues: UserFormValues = {
    name: "",
    email: "",
    password: "",
    role: "AGENT",
    managerId: ""
};

export type UserFormValues = z.infer<typeof UserSchema>;