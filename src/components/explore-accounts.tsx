"use client";

import { toast } from "sonner";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { accountsBtn } from "@/lib/constants";
import { useParams } from "next/navigation";

export default function ExploreAccounts() {
    const params = useParams<{ locale?: string }>();
    const locale = params?.locale || "en";
    const [loadingIndex, setLoadingIndex] = useState<number | null>(null);

    const handleLogin = async (email: string, password: string, index: number) => {
        if (loadingIndex !== null) return;
        setLoadingIndex(index);

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (!result || result.error || !result.ok) {
                toast.error("Invalid email or password");
                setLoadingIndex(null);
                return;
            }

            toast.success("Sign in successful");
            window.location.assign(`/${locale}`);
        } catch {
            toast.error("Something went wrong");
            setLoadingIndex(null);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center w-full p-8">
            <h2 className="text-xl font-bold mb-6 text-center">Explore using accounts</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 w-full max-w-sm">
                {accountsBtn.map((acc, index) => (
                    <Button
                        className="min-w-50"
                        key={index}
                        variant="outline"
                        disabled={loadingIndex !== null}
                        onClick={() => handleLogin(acc.email, acc.password, index)}
                    >
                        {loadingIndex === index ? "Signing in..." : acc.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}