"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, User, Lock, Building2, Shield } from "lucide-react";
import { toast } from "sonner";
import { call } from "@/lib/client-api";
import { dateFmt } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";

export type ProfileData = {
    id: string;
    name: string;
    email: string;
    role: string;
    commissionRate?: string | number | null;
    createdAt: string;
    tenant?: { id: string; name: string; slug: string } | null;
    manager?: { id: string; name: string; email: string } | null;
};

export default function ProfileView({ initialProfile }: { initialProfile: ProfileData }) {
    const t = useTranslations("profile");
    const locale = useLocale();
    const router = useRouter();

    const [name, setName] = useState(initialProfile.name);
    const [savingProfile, setSavingProfile] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);

    async function handleSaveProfile(e: React.FormEvent) {
        e.preventDefault();
        if (name.trim().length < 2) {
            toast.error(t("nameTooShort"));
            return;
        }

        setSavingProfile(true);
        const res = await call("profile", "PATCH", { name: name.trim() });
        setSavingProfile(false);

        if (!res.ok) {
            toast.error(res.error || t("saveFailed"));
            return;
        }

        toast.success(t("profileUpdated"));
        router.refresh();
    }

    async function handleChangePassword(e: React.FormEvent) {
        e.preventDefault();
        if (newPassword.length < 8) {
            toast.error(t("passwordTooShort"));
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error(t("passwordsMismatch"));
            return;
        }

        setSavingPassword(true);
        const res = await call("profile/password", "POST", {
            currentPassword,
            newPassword,
        });
        setSavingPassword(false);

        if (!res.ok) {
            toast.error(res.error || t("passwordFailed"));
            return;
        }

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast.success(t("passwordUpdated"));
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            {/* Header Card */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card/60 p-6">
                <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary">
                        {initialProfile.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold">{initialProfile.name}</h1>
                        <p className="text-sm text-muted-foreground" dir="ltr">
                            {initialProfile.email}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral" className="gap-1.5 px-3 py-1">
                        <Shield className="h-3.5 w-3.5" />
                        {initialProfile.role}
                    </Badge>
                    {initialProfile.tenant && (
                        <Badge variant="neutral" className="gap-1.5 px-3 py-1">
                            <Building2 className="h-3.5 w-3.5" />
                            {initialProfile.tenant.name}
                        </Badge>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* تعديل البيانات الأساسية */}
                <form
                    onSubmit={handleSaveProfile}
                    className="space-y-4 rounded-2xl border border-border/70 bg-card/60 p-6"
                >
                    <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                        <User className="h-4 w-4 text-primary" />
                        <h2 className="font-semibold">{t("accountInfo")}</h2>
                    </div>

                    <Field label={t("name")}>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </Field>

                    <Field label={t("email")}>
                        <Input value={initialProfile.email} disabled dir="ltr" />
                    </Field>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{t("joinedAt")}</span>
                        <span>{dateFmt(initialProfile.createdAt, locale)}</span>
                    </div>

                    <Button type="submit" disabled={savingProfile} className="w-full gap-2">
                        {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                        {t("saveChanges")}
                    </Button>
                </form>

                {/* تغيير كلمة المرور */}
                <form
                    onSubmit={handleChangePassword}
                    className="space-y-4 rounded-2xl border border-border/70 bg-card/60 p-6"
                >
                    <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                        <Lock className="h-4 w-4 text-primary" />
                        <h2 className="font-semibold">{t("security")}</h2>
                    </div>

                    <Field label={t("currentPassword")}>
                        <Input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                        />
                    </Field>

                    <Field label={t("newPassword")}>
                        <Input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                    </Field>

                    <Field label={t("confirmPassword")}>
                        <Input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </Field>

                    <Button type="submit" disabled={savingPassword} className="w-full gap-2">
                        {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                        {t("updatePassword")}
                    </Button>
                </form>
            </div>
        </div>
    );
}