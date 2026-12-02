"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "@/components/header";
import {
  AlertTriangle,
  CheckIcon,
  ChevronDown,
  ChevronRight,
  MegaphoneIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { useApp } from "@/lib/app-context";
import type { AlertSeverity } from "@/lib/data";

const severityStyle: Record<AlertSeverity, string> = {
  critical: "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/20 text-[var(--sp-brand-ink)]",
  high: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-orange-fill)]/15 text-[var(--sp-warning-ink)]",
  moderate: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-warning-fill)]/12 text-[var(--sp-warning-ink)]",
  info: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-body)]",
};

export default function AlertsPage() {
  const { alerts, acknowledgeAlert, alertStateReady } = useApp();
  const [expanded, setExpanded] = useState<string | null>(alerts[0]?.id ?? null);
  const openCount = alerts.filter((alert) => !alert.acknowledged).length;

  if (!alertStateReady) {
    return (
      <main className="page-rise">
        <Header title="Alerts" subtitle="Official CRK notices" right="settings" />
        <div className="px-4 pt-6">
          <div className="card rounded-2xl p-5 text-center text-[12px] text-[var(--sp-muted)]">
            Loading alerts…
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-rise">
      <Header title="Alerts" subtitle="Official CRK notices" right="settings" />

      <div className="space-y-3 px-4 pt-4">
        <div className="card rounded-2xl p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--sp-brand-fill)]/15 text-[var(--sp-brand-ink)]">
              <MegaphoneIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base uppercase tracking-[0.08em] text-[var(--sp-ink)]">
                {alerts.length} alerts · {openCount} awaiting acknowledgement
              </p>
              <p className="text-[11px] text-[var(--sp-muted)]">Sent by authorized airport personnel only</p>
            </div>
          </div>
          <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-2.5 text-[10.5px] leading-relaxed text-[var(--sp-muted)]">
            <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Every alert here is a simulated prototype message. Nothing is pushed from a real airport
            system and no alert authorizes an evacuation on its own — follow marshals on the ground.
          </p>
        </div>

        {alerts.map((alert) => {
          const isOpen = expanded === alert.id;
          return (
            <div key={alert.id} className="card overflow-hidden rounded-2xl">
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : alert.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-3 p-3.5 text-left"
              >
                <span className="tile mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
                  <AlertTriangle className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] ${severityStyle[alert.severity]}`}
                    >
                      {alert.severity}
                    </span>
                    {alert.test && (
                      <span className="rounded border border-[var(--sp-line-strong)] px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.08em] text-[var(--sp-body)]">
                        Test
                      </span>
                    )}
                    <span className="rounded border border-[var(--sp-success-line)]/35 bg-[var(--sp-success-fill)]/10 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-success-ink)]">
                      Official · simulated
                    </span>
                    {alert.acknowledged && (
                      <span className="flex items-center gap-1 text-[9.5px] uppercase tracking-[0.08em] text-[var(--sp-success-ink)]">
                        <CheckIcon className="h-3 w-3" /> Ack
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[13px] font-semibold leading-snug text-[var(--sp-ink)]">
                    {alert.headline}
                  </span>
                  <span className="mt-1 block text-[10.5px] leading-relaxed text-[var(--sp-muted)]">
                    {alert.source} · {alert.issuedAt}
                  </span>
                  <span className="block text-[10.5px] text-[var(--sp-muted)]">Affected: {alert.area}</span>
                </span>
                <ChevronDown
                  className={`mt-1 h-4 w-4 shrink-0 text-[var(--sp-body)] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="animate-[rise_.2s_ease-out] border-t border-[var(--sp-line)] px-3.5 py-3">
                  <p className="text-[12px] leading-relaxed text-[var(--sp-body)]">{alert.instructions}</p>

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => acknowledgeAlert(alert.id)}
                      disabled={alert.acknowledged}
                      className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-[11.5px] font-semibold uppercase tracking-[0.08em] ${
                        alert.acknowledged
                          ? "border border-[var(--sp-success-line)]/40 bg-[var(--sp-success-fill)]/10 text-[var(--sp-success-ink)]"
                          : "ribbon text-[var(--sp-on-brand)] active:scale-[.99]"
                      }`}
                    >
                      {alert.acknowledged ? (
                        <>
                          <CheckIcon className="h-4 w-4" /> Acknowledged
                        </>
                      ) : (
                        "Acknowledge alert"
                      )}
                    </button>
                    <Link
                      href={`/alerts/${alert.id}`}
                      className="flex h-10 items-center gap-1 rounded-xl border border-[var(--sp-line-strong)] px-3 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-ink)]"
                    >
                      Open <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <p className="mt-2 text-[10px] text-[var(--sp-subtle)]">
                    {alert.reached.toLocaleString()} devices reached · {alert.ackCount.toLocaleString()}{" "}
                    acknowledged (simulated)
                  </p>
                </div>
              )}
            </div>
          );
        })}

        <Link
          href="/admin/alerts"
          className="card flex items-center gap-3 rounded-2xl p-4 active:scale-[.99]"
        >
          <span className="tile grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
            <ShieldCheckIcon className="h-6 w-6" />
          </span>
          <span className="flex-1">
            <span className="block font-display text-base uppercase tracking-[0.08em] text-[var(--sp-ink)]">
              Alert administrator
            </span>
            <span className="block text-[11px] text-[var(--sp-muted)]">
              Compose, test and publish simulated alerts
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--sp-ink)]" />
        </Link>
      </div>
    </main>
  );
}
