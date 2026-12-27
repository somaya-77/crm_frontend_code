"use client";
// Imports
import { money } from "@/lib/utils";
import { call } from "@/lib/client-api";
import { Deal, Stage } from "@/lib/types";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Field, Input, Select } from "@/components/ui/form";
import { User, GripVertical, CirclePlus } from "lucide-react";

export function KanbanBoard({
  stages,
  deals: initial,
  customers,
}: {
  stages: Stage[];
  deals: Deal[];
  customers: { id: string; fullName: string }[];
}) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("pipeline");

  const [open, setOpen] = useState(false);
  const [deals, setDeals] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);

  useEffect(() => setDeals(initial), [initial]);

  const stageName = (s: Stage) => (locale === "ar" && s.nameAr ? s.nameAr : s.name);

  async function moveTo(stageId: string) {
    const deal = deals.find((d) => d.id === dragId);
    setDragId(null);
    setOverStage(null);
    if (!deal || deal.stageId === stageId) return;

    const previous = deals;
    setDeals((ds) => ds.map((d) => (d.id === deal.id ? { ...d, stageId } : d)));
    const res = await call(`deals/${deal.id}`, "PATCH", { stageId });
    if (!res.ok) setDeals(previous);
    else router.refresh();
  }

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const res = await call("deals", "POST", {
      title: f.get("title"),
      value: Number(f.get("value") || 0),
      customerId: f.get("customerId"),
    });
    if (!res.ok) return setError(res.error);
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      {/* Header Action */}
      <div className="flex justify-between">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <Button onClick={() => setOpen(true)} className="py-5!">
          <CirclePlus /> {t("addDeal")}
        </Button>
      </div>

      {/* Board Columns */}
      <div className="flex h-[calc(100vh-11rem)] items-stretch gap-4 custom-scrollbar divide-y divide-border/50 overflow-y-auto overscroll-contain scrollbar-gutter-stable pb-2 pt-1">
        {stages.map((s) => {
          const items = deals.filter((d) => d.stageId === s.id);
          const total = items.reduce((a, d) => a + Number(d.value), 0);
          const isOver = overStage === s.id;
          const stageColor = s.color || "#3b82f6";

          return (
            <section
              key={s.id}
              aria-label={stageName(s)}
              onDragOver={(e) => {
                e.preventDefault();
                setOverStage(s.id);
              }}
              onDragLeave={() => setOverStage((cur) => (cur === s.id ? null : cur))}
              onDrop={() => moveTo(s.id)}
              style={{ "--stage-color": stageColor } as React.CSSProperties}
              className={`flex h-full w-80 shrink-0 flex-col overflow-hidden rounded-xl border border-border/60 bg-muted/25 transition-all duration-200 ${
                isOver ? "border-primary/60 bg-primary/5 ring-2 ring-primary/30" : ""
              }`}
            >
              {/* Colored Top Accent Bar */}
              <div
                className="h-1 w-full shrink-0 rounded-t-xl"
                style={{ backgroundColor: stageColor }}
              />

              {/* Column Header */}
              <header className="flex shrink-0 items-center justify-between border-b border-border/40 px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full shadow-sm"
                    style={{ backgroundColor: stageColor }}
                  />
                  <h2 className="text-sm font-semibold tracking-tight text-foreground">
                    {stageName(s)}
                  </h2>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {items.length}
                  </span>
                </div>
                <span className="text-xs font-semibold text-foreground/80">
                  {money(total, locale)}
                </span>
              </header>

              {/* Cards Container (سكرول رأسي بلون المرحلة) */}
              <div className="stage-scroll flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3">
                {items.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/50 p-4 text-center text-xs text-muted-foreground">
                    {locale === "ar" ? "اسحب صفقة إلى هنا" : "Drop a deal here"}
                  </div>
                ) : (
                  items.map((d) => {
                    const isDragging = dragId === d.id;
                    return (
                      <article
                        key={d.id}
                        draggable
                        onDragStart={() => setDragId(d.id)}
                        onDragEnd={() => {
                          setDragId(null);
                          setOverStage(null);
                        }}
                        className={`group relative shrink-0 cursor-grab rounded-lg border border-border/70 bg-card p-3.5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md active:cursor-grabbing ${
                          isDragging ? "scale-[0.98] opacity-40" : ""
                        }`}
                      >
                        {/* Title + Drag Handle */}
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                            {d.title}
                          </p>
                          <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground" />
                        </div>

                        {/* Customer Link */}
                        <Link
                          href={`/customers/${d.customer.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:underline"
                        >
                          <User className="h-3.5 w-3.5" />
                          <span>{d.customer.fullName}</span>
                        </Link>

                        {/* Footer Value Badge */}
                        <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-2.5">
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-500">
                            {money(d.value, locale)}
                          </span>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Add Deal Modal */}
      <Modal open={open} onClose={() => setOpen(false)} title={t("addDeal")}>
        <form onSubmit={create} className="space-y-4">
          <Field label={t("dealTitle")}>
            <Input name="title" required />
          </Field>
          <Field label={t("value")}>
            <Input name="value" type="number" min={0} dir="ltr" />
          </Field>
          <Field label={t("customer")}>
            <Select name="customerId" required defaultValue="">
              <option value="" disabled>
                —
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName}
                </option>
              ))}
            </Select>
          </Field>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full">
            {t("save")}
          </Button>
        </form>
      </Modal>
    </>
  );
}