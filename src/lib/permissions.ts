export type AppRole = "SUPER_ADMIN" | "COMPANY_ADMIN" | "TEAM_MANAGER" | "SALES_AGENT";

export function normalizeRole(role?: string | null): AppRole {
    switch (role) {
        case "SUPER_ADMIN":
        case "COMPANY_ADMIN":
        case "TEAM_MANAGER":
        case "SALES_AGENT":
            return role;
        default:
            return "SALES_AGENT";
    }
}

export const permissions = {
    canManageTeam: (role?: string | null) => {
        const r = normalizeRole(role);
        return r === "COMPANY_ADMIN" || r === "SUPER_ADMIN";
    },
    canViewTeam: (role?: string | null) => {
        const r = normalizeRole(role);
        return r === "COMPANY_ADMIN" || r === "TEAM_MANAGER" || r === "SUPER_ADMIN";
    },
    canManageSettings: (role?: string | null) => {
        const r = normalizeRole(role);
        return r === "COMPANY_ADMIN" || r === "SUPER_ADMIN";
    },
    canDeleteRecords: (role?: string | null) => {
        const r = normalizeRole(role);
        return r === "COMPANY_ADMIN" || r === "SUPER_ADMIN";
    },
};