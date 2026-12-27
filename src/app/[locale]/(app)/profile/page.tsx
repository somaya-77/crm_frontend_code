import { cookies } from "next/headers";
import ProfileView, { ProfileData } from "./profile-view";


export default async function ProfilePage() {
    const cookieHeader = (await cookies()).toString();
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    let profile: ProfileData | null = null;
    try {
        const res = await fetch(`${baseUrl}/api/proxy/profile`, {
            headers: { cookie: cookieHeader },
            cache: "no-store",
        });
        if (res.ok) {
            const json = (await res.json()) as { profile?: ProfileData };
            profile = json.profile ?? null;
        }
    } catch {
        profile = null;
    }

    if (!profile) {
        return (
            <div className="rounded-xl border border-border/70 bg-card/60 p-6 text-sm text-muted-foreground">
                Unable to load profile.
            </div>
        );
    }

    return <ProfileView initialProfile={profile} />;
}