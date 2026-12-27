import { z } from "zod";

export const registerSchema = z.object({
  displayName: z.string().trim().min(2, "Display name must be at least 2 characters long").max(50, "Display name must be at most 50 characters long"),
  email: z.string().trim().toLowerCase().regex(
        /^\d{2}-\d{5}-\d@student\.aiub\.edu$/i,
        "Email must match XX-XXXXX-X@student.aiub.edu.",
      ),
      password: z.string().trim().min(8, "password must be at least 8 characters long").max(100, "Password must be at most 100 characters long"),
      confirmPassword: z.string().trim().min(1, "Confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    });

export type RegisterSchema = z.infer<typeof registerSchema>;    


