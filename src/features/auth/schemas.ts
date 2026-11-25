import { z } from "zod";

// Error messages are translation keys (auth.errors.*), not display text.
const email = z.string().trim().toLowerCase().email("invalidEmail");

const newPassword = z
  .string()
  .min(8, "passwordShort")
  .max(72, "passwordLong")
  .regex(/[A-Za-z]/, "passwordWeak")
  .regex(/[0-9]/, "passwordWeak");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "invalidCredentials"),
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "nameRequired").max(80, "nameLong"),
  email,
  password: newPassword,
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({ password: newPassword, confirm: z.string() })
  .refine((data) => data.password === data.confirm, {
    message: "passwordMismatch",
    path: ["confirm"],
  });
