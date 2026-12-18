import { Member } from "../types";
import { useTranslations } from "next-intl";

// Translations
const t = useTranslations("team");

export const UsersInputs = (managers: Member[]) => [
    { id: 1, label: "name", type: "text", name: "name", required: true },
    { id: 2, label: "email", type: "text", name: "email", required: true },
    { id: 3, label: "password", type: "password", name: "password", required: true },
    {
        id: 4,
        label: "role",
        type: "select",
        name: "role",
        options: [
            { label: t("roleAgent"), value: "AGENT" },
            { label: t("roleManager"), value: "MANAGER" },
            { label: t("roleAdmin"), value: "COMPANY_ADMIN" },
        ],
    },
    {
        id: 5,
        label: "manager",
        type: "select",
        name: "managerId",
        options: [
            { label: "—", value: "" },
            ...managers.map((m) => ({
                label: m.name,
                value: m.id,
            })),
        ],
    },
];