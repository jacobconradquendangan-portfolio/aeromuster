"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/header";
import { AlertTriangle, ChevronDown, ChevronRight, MegaphoneIcon, ShieldCheckIcon } from "@/components/icons";
import { announcements } from "@/lib/data";
import { useApp } from "@/lib/app-context";

const categoryStyles: Record<string, string> = {
  Emergency: "bg-[var(--sp-brand-fill)]/15 text-[var(--sp-brand-ink)] border-[var(--sp-brand-line)]/40",
  Advisory: "bg-[var(--sp-orange-fill)]/12 text-[var(--sp-warning-ink)] border-[var(--sp-warning-line)]/35",
  Notice: "bg-[var(--sp-tint)] text-[var(--sp-body)] border-[var(--sp-line-strong)]",
};

export default function NotificationsPage() {
  const { notices, markAllRead, unread, alerts, alertStateReady, alertStorageError } = useApp();
  const [expanded, setExpanded] = useState<string | null>("n1");

  useEffect(() => {
    if (!alertStateReady) return;
    const timer = setTimeout(markAllRead, 2000);
    return () => clearTimeout(timer);
  }, [alertStateReady, markAllRead]);

  return (
    <main className="page-rise">
      <Header align="center" right="avatar" />

      <div className="space-y-3 px-4 pt-4">
        <div className="overflow-hidden rounded-2xl border border-[var(--sp-line)] shadow-[0_18px_40px_-22px_rgba(0,0,0,.95)]">
          <img
            src="/img/crk-hero.jpg"
            alt="Clark International Airport façade"
            className="h-[132px] w-full object-cover"
          />
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <h1 className="font-display text-2xl font-semibold uppercase tracking-[0.12em] text-[var(--sp-ink)]">
            Notifications
          </h1>
          <span className="rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-tint)] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[var(--sp-body)]">
            {!alertStateReady ? "Loading" : unread > 0 ? `${unread} new` : "All read"}
          </span>
        </div>

        {alertStorageError && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--sp-warning-line)]/35 bg-[var(--sp-warning-fill)]/10 p-3 text-[11px] leading-relaxed text-[var(--sp-warning-ink)]"
          >
            {alertStorageError}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="font-display text-lg font-semibold uppercase tracking-[0.1em] text-[var(--sp-ink)]">
            Active alerts
          </h2>
          <Link
            href="/alerts"
            className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-brand-ink)]"
          >
            All alerts <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-2">
          {!alertStateReady ? (
            <p className="px-1 text-[11px] text-[var(--sp-muted)]">Loading alerts…</p>
          ) : alerts.slice(0, 3).map((alert) => (
            <Link
              key={alert.id}
              href={`/alerts/${alert.id}`}
              className={`card flex items-start gap-3 rounded-2xl p-3.5 active:scale-[.99] ${
                alert.acknowledged ? "opacity-90" : "ring-1 ring-[var(--sp-brand-line-strong)]/30"
              }`}
            >
              <span className="tile mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="rounded border border-[var(--sp-brand-line-strong)]/40 bg-[var(--sp-brand-fill)]/12 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.08em] text-[var(--sp-brand-ink)]">
                    {alert.severity}
                  </span>
                  {alert.test && (
                    <span className="rounded border border-[var(--sp-line-strong)] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.08em] text-[var(--sp-body)]">
                      Test
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-[12.5px] font-semibold leading-snug text-[var(--sp-ink)]">
                  {alert.headline}
                </span>
                <span className="mt-0.5 block text-[10px] text-[var(--sp-muted)]">
                  {alert.source} · {alert.issuedAt}
                </span>
              </span>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[var(--sp-body)]" />
            </Link>
          ))}
        </div>

        <div className="space-y-2.5">
          {!alertStateReady ? (
            <p className="px-1 text-[11px] text-[var(--sp-muted)]">Loading notifications…</p>
          ) : notices.map((notice) => {
            const isOpen = expanded === notice.id;
            return (
              <div
                key={notice.id}
                className={`card overflow-hidden rounded-2xl transition ${
                  notice.read ? "opacity-90" : "ring-1 ring-[var(--sp-brand-line-strong)]/25"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : notice.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 p-3.5 text-left"
                >
                  <span className="tile grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
                    <MegaphoneIcon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      {!notice.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sp-brand-fill)]" />}
                      <span className="truncate text-[12.5px] font-semibold text-[var(--sp-ink)]">
                        {notice.title}
                      </span>
                    </span>
                    <span className="mt-0.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.08em] text-[var(--sp-muted)]">
                      <span
                        className={`rounded border px-1.5 py-0.5 ${categoryStyles[notice.category]}`}
                      >
                        {notice.category}
                      </span>
                      {notice.time}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--sp-body)] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="animate-[rise_.2s_ease-out] border-t border-[var(--sp-line)] px-3.5 py-3 text-[12px] leading-relaxed text-[var(--sp-muted)]">
                    {notice.body}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-center py-1">
          <ChevronDown className="h-5 w-5 text-[var(--sp-subtle)]" />
        </div>

        <div className="ribbon rounded-full py-1.5 text-center">
          <h2 className="font-display text-[16px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)]">
            General announcements
          </h2>
        </div>

        <div className="panel-light rounded-2xl p-4">
          <div className="space-y-3.5">
            {announcements.map((item, index) => (
              <div key={item.id} className={index > 0 ? "border-t border-[var(--sp-line)]/15 pt-3.5" : ""}>
                <p className="flex items-start gap-2 text-[13px] font-semibold leading-snug text-[var(--sp-on-chip)]">
                  <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sp-brand)]" />
                  {item.title}
                </p>
                <p className="mt-1 pl-5.5 text-[11.5px] leading-relaxed text-[var(--sp-on-chip)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
