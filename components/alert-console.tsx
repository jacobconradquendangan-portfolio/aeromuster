"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckIcon,
  ClipboardIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { useApp } from "@/lib/app-context";
import {
  alertKinds,
  alertSeverities,
  type AirportAlert,
  type AlertKind,
  type AlertSeverity,
  type Notice,
} from "@/lib/data";

const severityTone: Record<AlertSeverity, string> = {
  critical: "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/20 text-[var(--sp-brand-ink)]",
  high: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-orange-fill)]/15 text-[var(--sp-warning-ink)]",
  moderate: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-warning-fill)]/12 text-[var(--sp-warning-ink)]",
  info: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-body)]",
};

const notificationCategoryTone: Record<Notice["category"], string> = {
  Emergency: "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/15 text-[var(--sp-brand-ink)]",
  Advisory: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-orange-fill)]/12 text-[var(--sp-warning-ink)]",
  Notice: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-body)]",
};

const notificationCategories: Notice["category"][] = ["Emergency", "Advisory", "Notice"];

export default function AlertConsole() {
  const { alerts, adminLog, publishAlert } = useApp();
  const [kind, setKind] = useState<AlertKind>("drill");
  const [severity, setSeverity] = useState<AlertSeverity>("high");
  const [notificationCategory, setNotificationCategory] = useState<Notice["category"]>("Emergency");
  const [area, setArea] = useState("Terminal 1 · Level 3");
  const [headline, setHeadline] = useState("");
  const [instructions, setInstructions] = useState("");
  const [source, setSource] = useState("CRK Airport Operations");
  const [test, setTest] = useState(true);
  const [published, setPublished] = useState<AirportAlert | null>(null);
  const [error, setError] = useState<string | null>(null);

  const latest = published ?? alerts[0] ?? null;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (headline.trim().length < 6) {
      setError("Give the alert a headline of at least 6 characters.");
      return;
    }
    if (instructions.trim().length < 20) {
      setError("Instructions need at least 20 characters so passengers know what to do.");
      return;
    }
    setError(null);
    const alert = publishAlert({
      kind,
      severity,
      notificationCategory,
      headline,
      instructions,
      area,
      source,
      test,
    });
    setPublished(alert);
    setHeadline("");
    setInstructions("");
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[var(--sp-warning-line)]/35 bg-[var(--sp-orange-fill)]/10 p-3.5">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-warning-ink)]">
          <ShieldCheckIcon className="h-4 w-4" /> Prototype console
        </p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--sp-warning-ink)]">
          Alerts update notifications in open tabs of this browser, including test drills. No push
          notification, radio call or airport system is contacted.
        </p>
      </div>

      <form onSubmit={submit} className="card space-y-4 rounded-2xl p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Alert type
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {alertKinds.map((item) => {
              const active = item.id === kind;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setKind(item.id);
                    setSource(item.defaultSource);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-left text-[11.5px] font-semibold transition ${
                    active
                      ? "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/15 text-[var(--sp-ink)]"
                      : "border-[var(--sp-line)] bg-[var(--sp-tint)] text-[var(--sp-muted)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Severity
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {alertSeverities.map((item) => {
              const active = item.id === severity;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  title={item.note}
                  onClick={() => setSeverity(item.id)}
                  className={`rounded-xl border px-1 py-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] transition ${
                    active ? severityTone[item.id] : "border-[var(--sp-line)] bg-[var(--sp-tint)] text-[var(--sp-muted)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
            {alertSeverities.find((item) => item.id === severity)?.note}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Notification category
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {notificationCategories.map((category) => {
              const active = category === notificationCategory;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setNotificationCategory(category)}
                  className={`rounded-xl border px-1.5 py-2 text-[10px] font-semibold uppercase tracking-[0.05em] transition ${
                    active
                      ? notificationCategoryTone[category]
                      : "border-[var(--sp-line)] bg-[var(--sp-tint)] text-[var(--sp-muted)]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
            Shown in Notifications; severity indicates urgency.
          </p>
        </div>

        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Affected area
          </span>
          <input
            value={area}
            onChange={(event) => setArea(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] px-3 text-[13px] text-[var(--sp-ink)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Headline
          </span>
          <input
            value={headline}
            onChange={(event) => setHeadline(event.target.value)}
            placeholder="e.g. Evacuate Level 3 — smoke reported near Gate 9"
            maxLength={90}
            className="mt-1.5 h-10 w-full rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] px-3 text-[13px] text-[var(--sp-ink)] placeholder:text-[var(--sp-subtle)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Instructions
          </span>
          <textarea
            value={instructions}
            onChange={(event) => setInstructions(event.target.value)}
            rows={4}
            maxLength={600}
            placeholder="Tell passengers what to do, where to go and what to avoid."
            className="mt-1.5 w-full resize-none rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] px-3 py-2.5 text-[13px] leading-relaxed text-[var(--sp-ink)] placeholder:text-[var(--sp-subtle)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Issuing authority
          </span>
          <input
            value={source}
            onChange={(event) => setSource(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] px-3 text-[13px] text-[var(--sp-ink)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
          />
        </label>

        <button
          type="button"
          role="switch"
          aria-checked={test}
          onClick={() => setTest((current) => !current)}
          className="flex w-full items-center gap-3 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3 text-left"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--sp-chip)] text-[var(--sp-brand)]">
            <ClipboardIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12.5px] font-semibold text-[var(--sp-ink)]">Test alert</span>
            <span className="block text-[10.5px] leading-snug text-[var(--sp-muted)]">
              Marks this alert as a drill and adds a Test badge.
            </span>
          </span>
          <span
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
              test ? "bg-[var(--sp-brand-fill)]" : "bg-[var(--sp-track)]"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-[var(--sp-knob)] shadow transition-transform ${
                test ? "translate-x-[22px]" : "translate-x-0.5"
              }`}
            />
          </span>
        </button>

        {error && (
          <p className="flex items-start gap-2 rounded-xl border border-[var(--sp-brand-line-strong)]/40 bg-[var(--sp-brand-fill)]/10 p-2.5 text-[11.5px] leading-relaxed text-[var(--sp-body)]">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
          </p>
        )}

        <div>
          <button
            type="submit"
            className="ribbon flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-display text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-on-brand)] active:scale-[.99]"
          >
            <MegaphoneIcon className="h-4 w-4" /> Publish alert
          </button>
        </div>
        <p className="px-1 text-[10px] leading-relaxed text-[var(--sp-subtle)]">
          Turn on Test alert to label this as a drill. Otherwise, it publishes as a standard alert.
        </p>
      </form>

      {latest && (
        <section className="card rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 font-display text-base uppercase tracking-[0.1em] text-[var(--sp-ink)]">
              <MegaphoneIcon className="h-4 w-4" /> Delivery status
            </p>
            <span className="rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-tint)] px-2 py-0.5 text-[9.5px] uppercase tracking-[0.1em] text-[var(--sp-body)]">
              {latest.test ? "Test" : "Standard"}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-[12.5px] font-semibold text-[var(--sp-ink)]">
            {latest.headline}
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <div className="flex items-center justify-between text-[10.5px] uppercase tracking-[0.1em] text-[var(--sp-muted)]">
                <span>Devices reached</span>
                <span className="text-[var(--sp-ink)]">{latest.reached.toLocaleString()}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--sp-tint)]">
                <div className="h-full w-full rounded-full bg-[var(--sp-success-fill)]" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[10.5px] uppercase tracking-[0.1em] text-[var(--sp-muted)]">
                <span>Acknowledged</span>
                <span className="text-[var(--sp-ink)]">
                  {latest.ackCount.toLocaleString()} ·{" "}
                  {Math.round((latest.ackCount / Math.max(1, latest.reached)) * 100)}%
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--sp-tint)]">
                <div
                  className="h-full rounded-full bg-[var(--sp-orange-fill)]"
                  style={{ width: `${Math.min(100, (latest.ackCount / Math.max(1, latest.reached)) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <p className="mt-3 flex items-start gap-2 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
            <CheckIcon className="mt-0.5 h-3 w-3 shrink-0 text-[var(--sp-success-ink)]" />
            Delivery, acknowledgement counts and timestamps are simulated for the evaluation.
          </p>
        </section>
      )}

      <section className="card rounded-2xl p-4">
        <p className="flex items-center gap-2 font-display text-base uppercase tracking-[0.1em] text-[var(--sp-ink)]">
          <ClipboardIcon className="h-4 w-4" /> Activity log
        </p>
        <ol className="mt-3 space-y-3">
          {adminLog.map((entry) => (
            <li key={entry.id} className="border-l border-[var(--sp-line)] pl-3">
              <p className="text-[10px] uppercase tracking-[0.08em] text-[var(--sp-muted)]">{entry.at}</p>
              <p className="mt-0.5 text-[12.5px] font-semibold text-[var(--sp-ink)]">{entry.action}</p>
              <p className="text-[11px] leading-relaxed text-[var(--sp-muted)]">{entry.detail}</p>
              <p className="text-[10px] text-[var(--sp-subtle)]">{entry.actor}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
