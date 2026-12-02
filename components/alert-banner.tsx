"use client";

import Link from "next/link";
import { AlertTriangle, CheckIcon, ChevronRight } from "@/components/icons";
import { useApp } from "@/lib/app-context";
import type { AlertSeverity } from "@/lib/data";

const tone: Record<AlertSeverity, string> = {
  critical: "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/20 text-[var(--sp-brand-ink)]",
  high: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-orange-fill)]/15 text-[var(--sp-warning-ink)]",
  moderate: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-warning-fill)]/12 text-[var(--sp-warning-ink)]",
  info: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-body)]",
};

export default function AlertBanner() {
  const { alerts, acknowledgeAlert } = useApp();
  const alert = alerts.find((item) => !item.acknowledged) ?? alerts[0];
  if (!alert) return null;

  return (
    <div className="rounded-2xl border border-[var(--sp-brand-line-strong)]/40 alert-banner-grad p-3.5">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--sp-brand-fill)]/20 text-[var(--sp-brand-ink)]">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <span
          className={`rounded border px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] ${tone[alert.severity]}`}
        >
          {alert.severity}
        </span>
        {alert.test && (
          <span className="rounded border border-[var(--sp-line-strong)] px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.08em] text-[var(--sp-body)]">
            Test
          </span>
        )}
        <span className="ml-auto text-[9.5px] uppercase tracking-[0.08em] text-[var(--sp-muted)]">
          Official · simulated
        </span>
      </div>

      <p className="mt-2 text-[13px] font-semibold leading-snug text-[var(--sp-ink)]">{alert.headline}</p>
      <p className="mt-0.5 text-[10.5px] text-[var(--sp-muted)]">
        {alert.source} · {alert.issuedAt} · {alert.area}
      </p>

      <div className="mt-2.5 flex gap-2">
        <Link
          href={`/alerts/${alert.id}`}
          className="flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--sp-brand-fill)] text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-on-brand)]"
        >
          Read alert <ChevronRight className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => acknowledgeAlert(alert.id)}
          disabled={alert.acknowledged}
          className="flex h-9 w-36 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--sp-line-strong)] px-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-ink)] disabled:opacity-60"
        >
          {alert.acknowledged ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-[var(--sp-success-ink)]" /> Acknowledged
            </>
          ) : (
            "Acknowledge"
          )}
        </button>
      </div>
    </div>
  );
}
