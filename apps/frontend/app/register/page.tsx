"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { useAuthStore } from "@/store/auth";

const registerSchema = z
  .object({
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    password_confirm: z.string().min(8, "Please confirm your password"),
    agree_terms: z.boolean(),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "Passwords do not match",
    path: ["password_confirm"],
  })
  .refine((data) => data.agree_terms === true, {
    message: "You must agree to the Terms of Service",
    path: ["agree_terms"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

function SocialProofBar() {
  return (
    <div className="mt-4 flex w-full items-center gap-3 rounded-full border border-border-light bg-surface-1 px-5 py-2.5 shadow-sm lg:w-[50%]">
      <div className="flex -space-x-2">
        {["A", "B", "C"].map((initial, i) => (
          <div
            key={initial}
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface-1 bg-surface-2 text-[10px] font-bold text-text-secondary"
            style={{ zIndex: 3 - i }}
          >
            {initial}
          </div>
        ))}
      </div>
      <div>
        <p className="text-sm font-bold text-text-heading">10 Million+ Users</p>
        <p className="text-xs text-text-muted">worldwide</p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const registerUser = useAuthStore((s) => s.register);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setError(null);
    try {
      const { agree_terms, ...payload } = data;
      await registerUser(payload);
      router.push("/app/dashboard");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: { message?: string }; email?: string[]; non_field_errors?: string[] } } } | undefined;
      const msg =
        axiosErr?.response?.data?.error?.message ||
        axiosErr?.response?.data?.non_field_errors?.[0] ||
        axiosErr?.response?.data?.email?.[0] ||
        "Registration failed. Please try again.";
      setError(msg);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-page px-4 py-8">
      <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-[32px] bg-surface-1 shadow-lg lg:flex-row">
        <div className="hidden lg:block lg:w-1/2">
          <AuthBrandPanel />
        </div>

        <div className="flex w-full flex-col px-8 py-10 lg:w-1/2 lg:px-10">
          <div className="mx-auto flex w-full max-w-sm flex-col">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border-light bg-surface-1">
              <img src="/echo-logo2.png" alt="EchoTask" className="h-7 w-7" />
            </div>

            <h1 className="mt-6 text-[28px] font-bold text-text-heading">Create Your Account</h1>
            <p className="mt-1 text-sm text-text-muted">
              Start turning your meetings into actionable insights
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {error && (
                <div className="rounded-md border border-error/30 bg-error/10 px-4 py-2.5 text-sm text-error">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="first_name" className="mb-1.5 block text-sm font-medium text-text-heading">
                    First Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                    <input
                      id="first_name"
                      autoComplete="given-name"
                      {...register("first_name")}
                      className="h-12 w-full rounded-full border border-border-light bg-surface-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
                      placeholder="John"
                    />
                  </div>
                  {errors.first_name && (
                    <p className="mt-1 text-xs text-error">{errors.first_name.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="last_name" className="mb-1.5 block text-sm font-medium text-text-heading">
                    Last Name
                  </label>
                  <input
                    id="last_name"
                    autoComplete="family-name"
                    {...register("last_name")}
                    className="h-12 w-full rounded-full border border-border-light bg-surface-2 px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
                    placeholder="Doe"
                  />
                  {errors.last_name && (
                    <p className="mt-1 text-xs text-error">{errors.last_name.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-text-heading">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                    className="h-12 w-full rounded-full border border-border-light bg-surface-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-error">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-text-heading">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    {...register("password")}
                    className="h-12 w-full rounded-full border border-border-light bg-surface-2 pl-10 pr-10 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
                    placeholder="Min. 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-text-muted hover:text-text-heading"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-error">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password_confirm" className="mb-1.5 block text-sm font-medium text-text-heading">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                  <input
                    id="password_confirm"
                    type="password"
                    autoComplete="new-password"
                    {...register("password_confirm")}
                    className="h-12 w-full rounded-full border border-border-light bg-surface-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary"
                    placeholder="Repeat your password"
                  />
                </div>
                {errors.password_confirm && (
                  <p className="mt-1 text-xs text-error">{errors.password_confirm.message}</p>
                )}
              </div>

              <div>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    {...register("agree_terms")}
                    className="mt-0.5 h-4 w-4 rounded border-border-primary text-accent-primary focus:ring-accent-primary"
                  />
                  <span className="text-sm text-text-heading">
                    I agree to the{" "}
                    <button type="button" className="text-accent-primary hover:underline">
                      Terms
                    </button>{" "}
                    and{" "}
                    <button type="button" className="text-accent-primary hover:underline">
                      Privacy Policy
                    </button>
                  </span>
                </label>
                {errors.agree_terms && (
                  <p className="mt-1 text-xs text-error">{errors.agree_terms.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-dark-green-start to-accent-primary text-sm font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  "Sign Up"
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-border-light" />
              <span className="text-xs text-text-muted">Or Continue With</span>
              <div className="h-px flex-1 bg-border-light" />
            </div>

            <button className="mt-4 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-border-light bg-surface-1 text-sm font-medium text-text-heading hover:bg-surface-2">
              <span className="text-sm font-bold text-accent-primary">G</span>
              Google
            </button>

            <p className="mt-6 text-center text-sm text-text-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-accent-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <SocialProofBar />
    </div>
  );
}
