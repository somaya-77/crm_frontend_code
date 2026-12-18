// import { auth } from "@/auth";
// import { api } from "@/lib/api";
// import { money } from "@/lib/utils";
// import { Dashboard } from "@/lib/types";
// import { redirect } from "@/i18n/navigation";
// import { DashboardCharts } from "./dashboard-charts";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";


// export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
//   const { locale } = await params;
//   setRequestLocale(locale);
//   const session = await auth();
//   if (session?.user.role === "SUPER_ADMIN") return redirect({ href: "/admin/tenants", locale });

//   const t = await getTranslations("dashboard");
//   const data = await api<Dashboard>("/dashboard");
//   const l = (await getLocale()) as string;

//   const stats = [
//     { label: t("customers"), value: data.totals.customers.toLocaleString(l) },
//     { label: t("vip"), value: data.totals.vip.toLocaleString(l) },
//     { label: t("revenue"), value: money(data.totals.revenue, l) },
//     { label: t("openDeals"), value: data.totals.openDeals.toLocaleString(l) },
//     { label: t("conversion"), value: `${data.totals.conversionRate.toLocaleString(l)}%` },
//     { label: t("openTasks"), value: data.totals.tasksOpen.toLocaleString(l) }
//   ];

//   return (
//     <div className="space-y-6">
//       <h1 className="text-xl font-semibold">{t("title")}</h1>
//       <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
//         {stats.map((s) => (
//           <Card key={s.label}>
//             <CardContent className="pt-4">
//               <p className="text-xs text-muted-foreground">{s.label}</p>
//               <p className="mt-1 text-xl font-semibold">{s.value}</p>
//             </CardContent>
//           </Card>
//         ))}
//       </div>

//       <DashboardCharts
//         locale={l}
//         revenueByMonth={data.revenueByMonth}
//         tiers={data.tiers}
//         pipeline={data.pipeline.map((p) => ({ name: l === "ar" && p.nameAr ? p.nameAr : p.name, value: p.value, count: p.count, color: p.color }))}
//         labels={{ revenue: t("revenueByMonth"), tiers: t("tierMix"), pipeline: t("pipelineValue"), VIP: "VIP", NORMAL: t("normal"), LOW: t("low") }}
//       />

//       <Card>
//         <CardHeader><CardTitle>{t("topAgents")}</CardTitle></CardHeader>
//         <CardContent>
//           {data.topAgents.length === 0 ? (
//             <p className="text-sm text-muted-foreground">{t("noWonDeals")}</p>
//           ) : (
//             <ul className="divide-y">
//               {data.topAgents.map((a, i) => (
//                 <li key={a.name} className="flex items-center justify-between py-2 text-sm">
//                   <span>{i + 1}. {a.name}</span>
//                   <span className="text-muted-foreground">{a.deals} · {money(a.value, l)}</span>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }


import { auth } from "@/auth";
import { api } from "@/lib/api";
import { money } from "@/lib/utils";
import { Dashboard } from "@/lib/types";
import { redirect } from "@/i18n/navigation";
import { DashboardCharts } from "./dashboard-charts";
import { getLocale, getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Crown, DollarSign, TrendingUp, CheckCircle2, Briefcase, Award } from "lucide-react";

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  if (session?.user.role === "SUPER_ADMIN") return redirect({ href: "/supper-admin/tenants", locale });

  const t = await getTranslations("dashboard");
  const data = await api<Dashboard>("/dashboard");
  const l = (await getLocale()) as string;

  const stats = [
    { label: t("customers"), value: data.totals.customers.toLocaleString(l), icon: Users, color: "text-blue-500 bg-blue-500/10" },
    { label: t("vip"), value: data.totals.vip.toLocaleString(l), icon: Crown, color: "text-amber-500 bg-amber-500/10" },
    { label: t("revenue"), value: money(data.totals.revenue, l), icon: DollarSign, color: "text-emerald-500 bg-emerald-500/10" },
    { label: t("openDeals"), value: data.totals.openDeals.toLocaleString(l), icon: Briefcase, color: "text-indigo-500 bg-indigo-500/10" },
    { label: t("conversion"), value: `${data.totals.conversionRate.toLocaleString(l)}%`, icon: TrendingUp, color: "text-purple-500 bg-purple-500/10" },
    { label: t("openTasks"), value: data.totals.tasksOpen.toLocaleString(l), icon: CheckCircle2, color: "text-rose-500 bg-rose-500/10" }
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Header section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">Welcome back, here is a quick overview of your business performance.</p>
      </div>

      {/* Stats Grid with Modern Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <Card key={idx} className="border-border/50 bg-card/60 backdrop-blur-sm hover:border-border transition-all shadow-sm">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                  <div className={`p-2 rounded-xl ${s.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-4">
                  <h2 className="text-xl font-bold tracking-tight">{s.value}</h2>
                  <span className="text-[10px] text-emerald-500 font-medium flex items-center gap-1 mt-1">
                    +4.2% from last month
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <DashboardCharts
        locale={l}
        revenueByMonth={data.revenueByMonth}
        tiers={data.tiers}
        pipeline={data.pipeline.map((p) => ({ name: l === "ar" && p.nameAr ? p.nameAr : p.name, value: p.value, count: p.count, color: p.color }))}
        labels={{ revenue: t("revenueByMonth"), tiers: t("tierMix"), pipeline: t("pipelineValue"), VIP: "VIP", NORMAL: t("normal"), LOW: t("low") }}
      />

      {/* Top Agents Section */}
      <Card className="border-border/50 bg-card/60 backdrop-blur-sm shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-semibold">{t("topAgents")}</CardTitle>
          <Award className="w-5 h-5 text-amber-500" />
        </CardHeader>
        <CardContent>
          {data.topAgents.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">{t("noWonDeals")}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {data.topAgents.map((a, i) => (
                <div key={a.name} className="flex items-center justify-between p-3 rounded-xl border border-border/40 bg-background/40">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm">
                      #{i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{a.name}</p>
                      <p className="text-xs text-muted-foreground">{a.deals} closed deals</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-500">{money(a.value, l)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}