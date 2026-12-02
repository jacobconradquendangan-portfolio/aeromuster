"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "@/components/header";
import AlertConsole from "@/components/alert-console";
import { AlertTriangle, ClipboardIcon, ShieldCheckIcon } from "@/components/icons";
import { useApp } from "@/lib/app-context";
import { demoPasscode, sosStatusLabels } from "@/lib/data";

export default function AdminAlertsPage() {
  const { role, setRole, sosRequests, sosCrossTabSyncAvailable, alertStorageError } = useApp();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (role !== "admin") {
    return (
      <main className="page-rise">
        <Header title="Administrator" subtitle="Alert Center" right="settings" />

        <div className="px-4 pt-6">
          <div className="flex flex-col items-center">
            <div className="tile grid h-[92px] w-[92px] place-items-center rounded-2xl shadow-[0_16px_30px_-16px_rgba(0,0,0,.9)]">
              <ShieldCheckIcon className="h-14 w-14 text-[var(--sp-brand)]" />
            </div>
            <h1 className="mt-3 font-display text-[24px] font-semibold uppercase tracking-[0.14em] text-[var(--sp-brand-ink)]">
              Alert administrator
            </h1>
            <p className="mt-1 max-w-[300px] text-center text-[12px] leading-relaxed text-[var(--sp-muted)]">
              Only authorized airport personnel can publish alerts to passengers.
            </p>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (code.trim().toUpperCase() !== demoPasscode) {
                setError("Wrong demo passcode. This is a prototype gate, not real authentication.");
                return;
              }
              setError(null);
              setRole("admin");
            }}
            className="card mt-5 space-y-3 rounded-2xl p-4"
          >
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
                Administrator passcode
              </span>
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="SAFE-DEMO"
                autoComplete="off"
                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] px-3 text-[14px] tracking-[0.14em] text-[var(--sp-ink)] placeholder:text-[var(--sp-subtle)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
              />
            </label>

            <p className="flex items-start gap-2 rounded-xl border border-[var(--sp-warning-line)]/30 bg-[var(--sp-warning-fill)]/10 p-2.5 text-[10.5px] leading-relaxed text-[var(--sp-warning-ink)]">
              <ClipboardIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Demo passcode <span className="font-semibold">SAFE-DEMO</span>. The gate exists to show
              the authorized-administrator role; it stores nothing and protects nothing.
            </p>

            {error && (
              <p className="flex items-start gap-2 rounded-xl border border-[var(--sp-brand-line-strong)]/40 bg-[var(--sp-brand-fill)]/10 p-2.5 text-[11.5px] leading-relaxed text-[var(--sp-body)]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
              </p>
            )}

            <button
              type="submit"
              className="ribbon flex h-11 w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)] active:scale-[.99]"
            >
              <ShieldCheckIcon className="h-4 w-4" /> Unlock console
            </button>
          </form>

          <Link
            href="/alerts"
            className="mt-3 block text-center text-[11px] uppercase tracking-[0.12em] text-[var(--sp-muted)]"
          >
            Back to passenger alerts
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-rise">
      <Header title="Alert Center" subtitle="Signed in as M. Santos · administrator" right="settings" />

      <div className="space-y-3 px-4 pt-4">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--sp-success-line)]/30 bg-[var(--sp-success-fill)]/10 px-3.5 py-2.5">
          <p className="text-[11px] leading-snug text-[var(--sp-success-ink)]">
            <span className="font-semibold">Administrator role active.</span> Passenger screens see
            these alerts immediately.
          </p>
          <button
            type="button"
            onClick={() => setRole("passenger")}
            className="shrink-0 rounded-full border border-[var(--sp-line-strong)] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[var(--sp-body)]"
          >
            Exit role
          </button>
        </div>

        {alertStorageError && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--sp-warning-line)]/35 bg-[var(--sp-warning-fill)]/10 p-3 text-[11px] leading-relaxed text-[var(--sp-warning-ink)]"
          >
            {alertStorageError}
          </p>
        )}

        <section
          aria-labelledby="admin-sos-requests-title"
          className="rounded-2xl border border-[var(--sp-warning-line)]/35 bg-[var(--sp-warning-fill)]/10 p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="admin-sos-requests-title"
              className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-[var(--sp-ink)]"
            >
              Incoming SOS requests
            </h2>
            <span className="rounded-full bg-[var(--sp-warning-fill)]/20 px-2 py-0.5 text-[10px] font-semibold text-[var(--sp-warning-ink)]">
              {sosRequests.length}
            </span>
          </div>
          {sosRequests.length === 0 ? (
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--sp-muted)]">
              Passenger mock calls and assistance requests will appear here.
            </p>
          ) : (
            <div className="no-scrollbar mt-2 max-h-64 space-y-2 overflow-y-auto" aria-live="polite">
              {sosRequests.map((request) => (
                <article
                  key={request.id}
                  className="rounded-xl border border-[var(--sp-line)] bg-[var(--sp-surface)] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] font-semibold text-[var(--sp-ink)]">
                      {request.categoryLabel}
                    </p>
                    <span className="shrink-0 rounded-full border border-[var(--sp-line-strong)] px-2 py-0.5 text-[9px] uppercase tracking-[0.06em] text-[var(--sp-body)]">
                      {sosStatusLabels[request.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-[var(--sp-muted)]">
                    Ref {request.ref} · {request.createdAt}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--sp-body)]">
                    {request.channel === "call" ? "Mock call" : "Written request"} · {request.location}
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--sp-muted)]">
                    {request.description || "No written description."}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--sp-subtle)]">
                    Routes to {request.routedTo}
                    {request.notifyContact ? " · Contact notification selected" : ""}
                  </p>
                </article>
              ))}
            </div>
          )}
          <p className="mt-2 text-[9.5px] leading-relaxed text-[var(--sp-subtle)]">
            Demo only:{" "}
            {sosCrossTabSyncAvailable
              ? "new requests sync between open tabs in this browser."
              : "requests sync only in this tab because cross-tab messaging is unavailable."}{" "}
            No call or message is sent.
          </p>
        </section>

        <AlertConsole />

        <Link
          href="/alerts"
          className="block pb-2 text-center text-[11px] uppercase tracking-[0.12em] text-[var(--sp-muted)]"
        >
          View as passenger
        </Link>
      </div>
    </main>
  );
}
