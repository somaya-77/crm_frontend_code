// "use client";
// // Imports
// import { TIER_COLORS } from "@/lib/constants";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";


// type Props = {
//   locale: string;
//   revenueByMonth: { month: string; revenue: number }[];
//   tiers: { tier: string; count: number }[];
//   pipeline: { name: string; value: number; count: number; color: string }[];
//   labels: Record<string, string>;
// };

// export function DashboardCharts({ locale, revenueByMonth, tiers, pipeline, labels }: Props) {
//   const compact = (n: number) => new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", { notation: "compact" }).format(n);
//   const tierData = tiers.map((t) => ({ name: labels[t.tier], value: t.count, tier: t.tier }));

//   return (
//     <div className="grid gap-4 lg:grid-cols-3">
//       <Card className="lg:col-span-2">
//         <CardHeader><CardTitle>{labels.revenue}</CardTitle></CardHeader>
//         <CardContent className="h-64" dir="ltr">
//           <ResponsiveContainer width="100%" height="100%">
//             <BarChart data={revenueByMonth}>
//               <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
//               <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
//               <YAxis tickFormatter={compact} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} width={48} />
//               <Tooltip formatter={(v) => compact(Number(v))} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
//               <Bar dataKey="revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} />
//             </BarChart>
//           </ResponsiveContainer>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader><CardTitle>{labels.tiers}</CardTitle></CardHeader>
//         <CardContent className="h-64" dir="ltr">
//           <ResponsiveContainer width="100%" height="100%">
//             <PieChart>
//               <Pie data={tierData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2} label>
//                 {tierData.map((d) => <Cell key={d.tier} fill={TIER_COLORS[d.tier]} />)}
//               </Pie>
//               <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
//             </PieChart>
//           </ResponsiveContainer>
//         </CardContent>
//       </Card>

//       <Card className="lg:col-span-3">
//         <CardHeader><CardTitle>{labels.pipeline}</CardTitle></CardHeader>
//         <CardContent className="h-64" dir="ltr">
//           <ResponsiveContainer width="100%" height="100%">
//             <BarChart data={pipeline}>
//               <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
//               <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
//               <YAxis tickFormatter={compact} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} width={48} />
//               <Tooltip formatter={(v) => compact(Number(v))} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
//               <Bar dataKey="value" radius={[4, 4, 0, 0]}>
//                 {pipeline.map((p) => <Cell key={p.name} fill={p.color} />)}
//               </Bar>
//             </BarChart>
//           </ResponsiveContainer>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }



"use client";

import { TIER_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Props = {
  locale: string;
  revenueByMonth: { month: string; revenue: number }[];
  tiers: { tier: string; count: number }[];
  pipeline: { name: string; value: number; count: number; color: string }[];
  labels: Record<string, string>;
};

export function DashboardCharts({ locale, revenueByMonth, tiers, pipeline, labels }: Props) {
  const compact = (n: number) => new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", { notation: "compact" }).format(n);
  const tierData = tiers.map((t) => ({ name: labels[t.tier] || t.tier, value: t.count, tier: t.tier }));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Revenue Chart */}
      <Card className="lg:col-span-2 border-border/50 bg-card/60 backdrop-blur-sm shadow-sm">
        <CardHeader><CardTitle className="text-base font-semibold">{labels.revenue}</CardTitle></CardHeader>
        <CardContent className="h-72" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByMonth} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.4} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.4} />
              <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={compact} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} width={48} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => compact(Number(v))} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, boxShadow: "0 10px 15px -3px rgba(0,0,0,0.3)" }} />
              <Bar dataKey="revenue" fill="url(#revenueGradient)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tiers Pie Chart */}
      <Card className="border-border/50 bg-card/60 backdrop-blur-sm shadow-sm">
        <CardHeader><CardTitle className="text-base font-semibold">{labels.tiers}</CardTitle></CardHeader>
        <CardContent className="h-72 flex items-center justify-center" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={tierData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={85} paddingAngle={4} label>
                {tierData.map((d) => <Cell key={d.tier} fill={TIER_COLORS[d.tier]} stroke="transparent" />)}
              </Pie>
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, boxShadow: "0 10px 15px -3px rgba(0,0,0,0.3)" }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Pipeline Value Chart */}
      <Card className="lg:col-span-3 border-border/50 bg-card/60 backdrop-blur-sm shadow-sm">
        <CardHeader><CardTitle className="text-base font-semibold">{labels.pipeline}</CardTitle></CardHeader>
        <CardContent className="h-72" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={pipeline} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.4} />
              <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={compact} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} width={48} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => compact(Number(v))} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, boxShadow: "0 10px 15px -3px rgba(0,0,0,0.3)" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {pipeline.map((p) => <Cell key={p.name} fill={p.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}