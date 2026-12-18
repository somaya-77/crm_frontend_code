"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { signIn } from "next-auth/react";
import { defaultValue, LoginSchema, LoginSchemaType } from "@/lib/schemas/login.schema";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
// import { toast } from "sonner";

export function LoginForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);


  // form
  const form = useForm<LoginSchemaType>({
    resolver: zodResolver(LoginSchema),
    defaultValues: defaultValue,
  });

  const onSubmit = async (data: LoginSchemaType) => {
    const { email, password } = data;
    console.log("data", data);
    try {
      const response = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (!response?.ok) {
        toast.error(response?.error || "Login failed");
        console.log("Login failed", response);
        return;
      }

      toast.success("Login successful!");
      console.log("Login successful", response);

      router.push("/");
      router.refresh();

    } catch (err) {
      toast.error("Something went wrong");
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="space-y-5 pt-6">
        <div>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Field label={t("email")}>
            <Input type="email" {...form.register("email")}/>
          </Field>
          <Field label={t("password")}>
            <Input type="password" {...form.register("password")} />
          </Field>
          {error && <p role="alert" className="text-sm text-destructive">{t("error")}</p>}
          <Button type="submit" disabled={loading} className="w-full">{t("submit")}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
