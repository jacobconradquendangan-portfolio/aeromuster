"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/header";
import Sheet from "@/components/sheet";
import {
  AlertTriangle,
  BellIcon,
  CameraIcon,
  CheckIcon,
  ChevronRight,
  ClipboardIcon,
  LogoutIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { useApp } from "@/lib/app-context";
import { sosStatusLabels, type SosStatus } from "@/lib/data";

const statusTone: Record<SosStatus, string> = {
  received: "border-[var(--sp-warning-line)]/40 bg-[var(--sp-orange-fill)]/10 text-[var(--sp-warning-ink)]",
  acknowledged: "border-[var(--sp-success-line)]/35 bg-[var(--sp-success-fill)]/10 text-[var(--sp-success-ink)]",
  assigned: "border-[var(--sp-success-line)]/50 bg-[var(--sp-success-fill)]/18 text-[var(--sp-success-ink)]",
  cancelled: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-subtle)]",
};

const personal = [
  { label: "Address", value: "Block 1, Lot 2, JD Street, Pasay City, Philippines" },
  { label: "Email", value: "janedoe2000@gmail.com" },
  { label: "Contact Number", value: "0999 121 2233" },
];

const contact = [
  { label: "Contact Person", value: "John Doe" },
  { label: "Relationship", value: "Brother" },
  { label: "Contact Number", value: "0999 121 2233" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { sosRequests, cancelSosRequest } = useApp();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);

  return (
    <main className="page-rise">
      <Header align="center" right="settings" />

      <div className="space-y-3 px-4 pt-5">
        <div className="card relative overflow-hidden rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img
                src="/img/avatar.jpg"
                alt="Jane Doe"
                className="h-[92px] w-[92px] rounded-full border-2 border-[var(--sp-brand-line)]/40 object-cover shadow-[0_0_22px_rgba(255,60,60,.25)]"
              />
              <span className="ribbon absolute -bottom-1 right-0 grid h-8 w-8 place-items-center rounded-full border-2 border-[var(--sp-line)] text-[var(--sp-on-brand)]">
                <CameraIcon className="h-4 w-4" />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate font-display text-[26px] font-semibold uppercase leading-none tracking-[0.02em] text-[var(--sp-ink)]">
                  Jane Doe, 24
                </h1>
                <span
                  aria-label="Verified passenger"
                  className="grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-[#1d9bf0] text-[var(--sp-on-brand)]"
                >
                  <CheckIcon className="h-3 w-3" />
                </span>
              </div>
              <div className="relative mt-2.5 h-2 w-full max-w-[150px] overflow-hidden rounded-full bg-[var(--sp-track)]">
                <div className="h-full w-[82%] rounded-full bg-[linear-gradient(90deg,#f0b429,#ffd97a)]" />
              </div>
              <p className="mt-1.5 font-display text-[10px] uppercase tracking-[0.18em] text-[var(--sp-warning-ink)]">
                Profile 82% complete
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--sp-line)] pt-2.5">
            <span className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.1em] text-[var(--sp-muted)]">
              <ShieldCheckIcon className="h-3.5 w-3.5" /> Verified via eGovPH
            </span>
            <span className="font-display text-[15px] uppercase tracking-[0.16em] text-[var(--sp-ink)]">
              Profile
            </span>
          </div>
        </div>

        <div className="ribbon rounded-full py-1.5 text-center">
          <h2 className="font-display text-[16px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)]">
            Personal information
          </h2>
        </div>
        <div className="card space-y-2 rounded-2xl p-4">
          {personal.map((row) => (
            <div key={row.label} className="flex gap-2 text-[12.5px] leading-relaxed">
              <span className="shrink-0 font-semibold text-[var(--sp-ink)]">{row.label}:</span>
              <span className="min-w-0 text-[var(--sp-body)]">{row.value}</span>
            </div>
          ))}
        </div>

        <div className="ribbon rounded-full py-1.5 text-center">
          <h2 className="font-display text-[16px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)]">
            Emergency contact
          </h2>
        </div>
        <div className="card space-y-2 rounded-2xl p-4">
          {contact.map((row) => (
            <div key={row.label} className="flex gap-2 text-[12.5px] leading-relaxed">
              <span className="shrink-0 font-semibold text-[var(--sp-ink)]">{row.label}:</span>
              <span className="min-w-0 flex-1 text-[var(--sp-body)]">{row.value}</span>
              {row.label === "Contact Number" && (
                <a
                  href="tel:09991212233"
                  aria-label="Call emergency contact"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--sp-surface)] text-[var(--sp-brand-ink)]"
                >
                  <PhoneIcon className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>

        <div className="ribbon rounded-full py-1.5 text-center">
          <h2 className="font-display text-[16px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)]">
            My assistance requests
          </h2>
        </div>
        {sosRequests.length === 0 ? (
          <div className="card rounded-2xl p-4">
            <p className="text-[12px] leading-relaxed text-[var(--sp-muted)]">
              No SOS requests yet. Use the red button on any screen to report an incident; the request
              reference and its status appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sosRequests.map((request) => (
              <div key={request.id} className="card rounded-2xl p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-[15px] uppercase tracking-[0.04em] text-[var(--sp-ink)]">
                      {request.categoryLabel}
                    </p>
                    <p className="text-[10.5px] text-[var(--sp-muted)]">
                      Ref {request.ref} · {request.createdAt}
                      {request.channel === "call" ? " · Instant call" : ""}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] uppercase tracking-[0.06em] ${statusTone[request.status]}`}
                  >
                    {sosStatusLabels[request.status]}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[var(--sp-muted)]">
                  {request.description ? `“${request.description}”` : "Instant call — no written description."}
                </p>
                <p className="mt-1 text-[10.5px] text-[var(--sp-subtle)]">
                  {request.routedTo} · {request.location}
                  {request.notifyContact ? " · contact notified" : ""}
                </p>
                {request.status !== "cancelled" && (
                  <button
                    type="button"
                    onClick={() => cancelSosRequest(request.id)}
                    className="mt-2 rounded-lg border border-[var(--sp-line-strong)] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[var(--sp-body)]"
                  >
                    Cancel request
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="flex items-start gap-2 px-1 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Requests and status changes are simulated in this prototype. Nothing is transmitted to an
          airport desk.
        </p>

        <div className="card overflow-hidden rounded-2xl">
          <Link
            href="/alerts"
            className="flex items-center justify-between gap-3 border-b border-[var(--sp-line)] px-4 py-3.5 active:bg-[var(--sp-tint)]"
          >
            <span className="flex items-center gap-2 font-display text-[17px] uppercase tracking-[0.08em] text-[var(--sp-ink)]">
              <BellIcon className="h-5 w-5 text-[var(--sp-brand-ink)]" /> Alerts
            </span>
            <ChevronRight className="h-4 w-4 text-[var(--sp-body)]" />
          </Link>
          <Link
            href="/admin/alerts"
            className="flex items-center justify-between gap-3 border-b border-[var(--sp-line)] px-4 py-3.5 active:bg-[var(--sp-tint)]"
          >
            <span className="flex items-center gap-2 font-display text-[17px] uppercase tracking-[0.08em] text-[var(--sp-ink)]">
              <ClipboardIcon className="h-5 w-5 text-[var(--sp-brand-ink)]" /> Administrator console
            </span>
            <ChevronRight className="h-4 w-4 text-[var(--sp-body)]" />
          </Link>
          <a
            href="https://e.gov.ph"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-3 border-b border-[var(--sp-line)] px-4 py-3.5 active:bg-[var(--sp-tint)]"
          >
            <span className="font-display text-[17px] uppercase tracking-[0.08em] text-[var(--sp-ink)]">
              eGovPH
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">
              <span className="text-[var(--sp-info-ink)]">e</span>
              <span className="text-[var(--sp-warning-ink)]">Gov</span>
              <span className="text-[var(--sp-brand-ink)]">PH</span>
            </span>
          </a>
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left active:bg-[var(--sp-tint)]"
          >
            <span className="font-display text-[17px] uppercase tracking-[0.08em] text-[var(--sp-ink)]">
              Logout
            </span>
            <LogoutIcon className="h-5 w-5 text-[var(--sp-body)]" />
          </button>
        </div>

        <p className="px-1 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
          Your emergency profile is shared with CRK security only when you send an SOS request. Data
          stays in this browser session under RA 10173 — reset it from Settings.
        </p>
      </div>

      <Sheet open={logoutOpen} onClose={() => setLogoutOpen(false)} title="Log out?" subtitle="SafePass">
        <p className="text-[13px] leading-relaxed text-[var(--sp-muted)]">
          Emergency maps and hotlines stay available without an account. You will need to sign in
          again with eGovPH to send SOS alerts.
        </p>
        <button
          type="button"
          onClick={() => {
            setLogoutOpen(false);
            setSignedOut(true);
            setTimeout(() => router.push("/"), 1400);
          }}
          className="ribbon mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-display text-base uppercase tracking-[0.1em] text-[var(--sp-on-brand)]"
        >
          <LogoutIcon className="h-4 w-4" /> Log out
        </button>
        <button
          type="button"
          onClick={() => setLogoutOpen(false)}
          className="mt-2 w-full rounded-2xl border border-[var(--sp-line-strong)] py-3 text-sm text-[var(--sp-body)]"
        >
          Stay signed in
        </button>
      </Sheet>

      {signedOut && (
        <div className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+14px)] z-[70] flex justify-center px-4">
          <div className="flex items-center gap-2 rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-bg)]/95 px-4 py-2.5 text-[12px] text-[var(--sp-ink)] shadow-2xl backdrop-blur">
            <CheckIcon className="h-4 w-4 text-[#4ade80]" /> Signed out — emergency tools remain available
          </div>
        </div>
      )}
    </main>
  );
}
