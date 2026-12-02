"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckIcon,
  ChevronRight,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  XIcon,
} from "@/components/icons";
import { useApp } from "@/lib/app-context";
import {
  emergencyContactName,
  sosCategories,
  sosDefaultLocation,
  sosStatusLabels,
  type SosCategory,
  type SosRequest,
  type SosStatus,
} from "@/lib/data";

type Step = "category" | "details" | "review" | "result";

const timeline: SosStatus[] = ["received", "acknowledged", "assigned"];

export default function SosOverlay() {
  const {
    sosOpen,
    sosCategoryId,
    closeSos,
    createSosRequest,
    sosRequests,
  } = useApp();

  const [step, setStep] = useState<Step>("category");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(sosDefaultLocation);
  const [notifyContact, setNotifyContact] = useState(true);
  const [created, setCreated] = useState<SosRequest | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sosOpen) return;
    setError(null);
    setCreated(null);
    if (sosCategoryId) {
      setCategoryId(sosCategoryId);
      setStep("details");
    } else {
      setCategoryId(null);
      setStep("category");
    }
    setDescription("");
    setLocation(sosDefaultLocation);
    setNotifyContact(true);
  }, [sosOpen, sosCategoryId]);

  useEffect(() => {
    if (!sosOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSos();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [sosOpen, closeSos]);

  if (!sosOpen) return null;

  const category = sosCategories.find((item) => item.id === categoryId) ?? null;
  const live = created
    ? sosRequests.find((request) => request.id === created.id) ?? created
    : null;

  const sendInstant = (item: SosCategory) => {
    const request = createSosRequest({
      categoryId: item.id,
      description: "",
      location,
      notifyContact,
      channel: "call",
    });
    setCreated(request);
    setError(null);
    setStep("result");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Emergency assistance request"
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
    >
      <div className="absolute inset-0 bg-[var(--sp-bg)]/90 backdrop-blur-sm" onClick={closeSos} aria-hidden />
      <div className="relative flex max-h-[94dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-3xl border border-[var(--sp-brand-line-strong)]/35 sos-panel-grad text-center shadow-[0_-24px_80px_rgba(0,0,0,.9)] sm:rounded-3xl">
        <button
          type="button"
          onClick={closeSos}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-[var(--sp-tint)] text-[var(--sp-body)]"
        >
          <XIcon className="h-4 w-4" />
        </button>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(env(safe-area-inset-bottom)+22px)] pt-6 text-left">
          {step !== "result" && (
            <>
              <div className="grid h-16 w-16 place-items-center rounded-full border border-[var(--sp-brand-line-strong)]/40 bg-[var(--sp-brand-fill)]/12">
                <AlertTriangle className="h-8 w-8 text-[var(--sp-brand-ink)]" />
              </div>
              <h2 className="mt-3 font-display text-2xl font-semibold uppercase tracking-[0.12em] text-[var(--sp-body)]">
                {step === "category" && "What is happening?"}
                {step === "details" && "Tell us what you need"}
                {step === "review" && "Review your request"}
              </h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--sp-muted)]">
                {step === "category" && "Choose a category — each one routes to a different airport desk."}
                {step === "details" && "Your description and location go into the request reference."}
                {step === "review" && "This demo simulates submission. Nothing is transmitted."}
              </p>
            </>
          )}

          {step === "category" && (
            <div className="mt-4 space-y-2">
              {sosCategories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCategoryId(item.id);
                    setStep("details");
                    setError(null);
                  }}
                  className="flex w-full items-start gap-3 rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3 text-left active:scale-[.99]"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--sp-brand-fill)]/15 text-[var(--sp-brand-ink)]">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-[var(--sp-ink)]">{item.label}</span>
                    <span className="block text-[10.5px] text-[var(--sp-muted)]">{item.desk}</span>
                    <span className="mt-0.5 block text-[10px] uppercase tracking-[0.06em] text-[var(--sp-brand-ink)]">
                      Routes to {item.routedTo}
                    </span>
                  </span>
                  <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-[var(--sp-body)]" />
                </button>
              ))}
            </div>
          )}

          {step === "details" && category && (
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3">
                <p className="text-[12.5px] font-semibold text-[var(--sp-ink)]">{category.label}</p>
                <p className="text-[10.5px] text-[var(--sp-muted)]">{category.note}</p>
                <button
                  type="button"
                  onClick={() => setStep("category")}
                  className="mt-1 text-[10px] uppercase tracking-[0.08em] text-[var(--sp-brand-ink)]"
                >
                  Change category
                </button>
              </div>

              <div className="rounded-2xl border border-[var(--sp-brand-line)]/40 bg-[var(--sp-brand-fill)]/10 p-3">
                <p className="text-[12px] font-semibold text-[var(--sp-ink)]">Need help right now? Call instantly</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-[var(--sp-muted)]">
                  One tap sends {category.routedTo} your location and opens the mock emergency line — no typing
                  needed.
                </p>
                <button
                  type="button"
                  onClick={() => sendInstant(category)}
                  className="ribbon mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-on-brand)] active:scale-[.99]"
                >
                  <PhoneIcon className="h-4 w-4" /> Call now · instant dispatch
                </button>
              </div>

              <div className="flex items-center gap-2 text-[9.5px] uppercase tracking-[0.12em] text-[var(--sp-subtle)]">
                <span className="h-px flex-1 bg-[var(--sp-line-strong)]" />
                or type the problem
                <span className="h-px flex-1 bg-[var(--sp-line-strong)]" />
              </div>

              <label className="block">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-muted)]">
                  What do you need? *
                </span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  maxLength={220}
                  placeholder="e.g. Passenger collapsed near Gate 7, not responding."
                  className="mt-1 h-[86px] w-full resize-none rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] px-3 py-2.5 text-[13px] leading-relaxed text-[var(--sp-ink)] placeholder:text-[var(--sp-subtle)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
                />
                <span className="mt-0.5 block text-right text-[10px] text-[var(--sp-subtle)]">
                  {description.length}/220
                </span>
              </label>

              <label className="block">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-muted)]">
                  Location
                </span>
                <span className="relative mt-1 flex items-center">
                  <MapPinIcon className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--sp-brand-ink)]" />
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] pl-9 pr-3 text-[12.5px] text-[var(--sp-ink)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
                  />
                </span>
                <span className="mt-1 flex items-center gap-2 text-[10px] text-[var(--sp-subtle)]">
                  Prefilled from your simulated position — no GPS is used.
                  <button
                    type="button"
                    onClick={() => setLocation(sosDefaultLocation)}
                    className="underline"
                  >
                    Reset
                  </button>
                </span>
              </label>

              <button
                type="button"
                role="switch"
                aria-checked={notifyContact}
                onClick={() => setNotifyContact((current) => !current)}
                className="flex w-full items-center gap-3 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold text-[var(--sp-ink)]">
                    Notify my emergency contact
                  </span>
                  <span className="block text-[10.5px] leading-snug text-[var(--sp-muted)]">
                    {emergencyContactName} is the designated assistance recipient for this request.
                  </span>
                </span>
                <span
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    notifyContact ? "bg-[var(--sp-brand-fill)]" : "bg-[var(--sp-track)]"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-[var(--sp-knob)] shadow transition-transform ${
                      notifyContact ? "translate-x-[22px]" : "translate-x-0.5"
                    }`}
                  />
                </span>
              </button>

              {error && (
                <p className="flex items-start gap-2 rounded-xl border border-[var(--sp-brand-line-strong)]/40 bg-[var(--sp-brand-fill)]/10 p-2.5 text-[11px] leading-relaxed text-[var(--sp-body)]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  if (description.trim().length < 8) {
                    setError("Add a short description (at least 8 characters) so the desk knows what to bring.");
                    return;
                  }
                  setError(null);
                  setStep("review");
                }}
                className="ribbon flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)] active:scale-[.99]"
              >
                Continue
              </button>
            </div>
          )}

          {step === "review" && category && (
            <div className="mt-4 space-y-3">
              <dl className="space-y-2 text-[12px]">
                {[
                  ["Category", category.label],
                  ["Routed to", category.routedTo],
                  ["Description", description],
                  ["Location", location],
                  ["Emergency contact", notifyContact ? emergencyContactName : "Not notified"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] px-3 py-2.5">
                    <dt className="text-[10px] uppercase tracking-[0.08em] text-[var(--sp-muted)]">{label}</dt>
                    <dd className="mt-0.5 text-[12.5px] text-[var(--sp-ink)]">{value}</dd>
                  </div>
                ))}
              </dl>

              <p className="flex items-start gap-2 rounded-xl border border-[var(--sp-success-line)]/25 bg-[var(--sp-success-fill)]/10 p-3 text-[10.5px] leading-relaxed text-[var(--sp-success-ink)]">
                <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Consent: this information is shared with {category.routedTo} for this request only.
                Location is simulated, and nothing leaves this device in the prototype.
              </p>

              <button
                type="button"
                onClick={() => {
                  const request = createSosRequest({
                    categoryId: category.id,
                    description,
                    location,
                    notifyContact,
                    channel: "message",
                  });
                  setCreated(request);
                  setStep("result");
                }}
                className="ribbon flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)] active:scale-[.99]"
              >
                <ShieldCheckIcon className="h-4 w-4" /> Send request (simulated)
              </button>

              <button
                type="button"
                onClick={() => setStep("details")}
                className="w-full py-1 text-[11px] uppercase tracking-[0.12em] text-[var(--sp-muted)]"
              >
                Back to details
              </button>
            </div>
          )}

          {step === "result" && live && (
            <div className="text-center">
              <div className="mx-auto mt-1 grid h-20 w-20 place-items-center rounded-full bg-[var(--sp-success-fill)]/20 ring-1 ring-[var(--sp-success-line)]/60">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--sp-success-fill)] text-[var(--sp-on-brand)]">
                  <CheckIcon className="h-8 w-8" />
                </span>
              </div>
              <h2 className="mt-3 font-display text-2xl uppercase tracking-[0.12em] text-[var(--sp-success-ink)]">
                Request received
              </h2>
              <p className="mx-auto mt-1.5 max-w-[300px] text-[12px] leading-relaxed text-[var(--sp-body)]">
                {live.routedTo} has the request for {live.categoryLabel.toLowerCase()}.
                {live.channel === "call"
                  ? " Stay on the line — a marshal is being dispatched to your location in this simulation."
                  : " A marshal is being dispatched to your location in this simulation."}
              </p>

              <div className="mt-4 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3 text-left">
                <p className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--sp-ink)]">
                  <span className="font-semibold">Reference {live.ref}</span>
                  <span className="rounded-full border border-[var(--sp-line-strong)] px-2 py-0.5 text-[9.5px] uppercase tracking-[0.06em] text-[var(--sp-muted)]">
                    {sosStatusLabels[live.status]}
                  </span>
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--sp-muted)]">
                  {live.categoryLabel} · {live.location} · {live.createdAt}
                  {live.channel === "call" ? " · Instant call" : ""}
                </p>
                {live.description ? (
                  <p className="mt-1 line-clamp-2 text-[10.5px] italic leading-relaxed text-[var(--sp-muted)]">
                    “{live.description}”
                  </p>
                ) : (
                  <p className="mt-1 text-[10.5px] italic leading-relaxed text-[var(--sp-muted)]">
                    Instant call — no written description.
                  </p>
                )}
              </div>

              <ol className="mt-3 space-y-2 text-left">
                {timeline.map((status) => {
                  const index = timeline.indexOf(status);
                  const current = timeline.indexOf(
                    live.status === "cancelled" ? "received" : live.status,
                  );
                  const done = index <= current;
                  return (
                    <li key={status} className="flex items-center gap-2.5">
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                          done ? "bg-[var(--sp-success-fill)] text-[var(--sp-on-brand)]" : "border border-[var(--sp-line-strong)] text-[var(--sp-subtle)]"
                        }`}
                      >
                        {done ? <CheckIcon className="h-3 w-3" /> : index + 1}
                      </span>
                      <span
                        className={`text-[11.5px] ${done ? "text-[var(--sp-success-ink)]" : "text-[var(--sp-subtle)]"}`}
                      >
                        {sosStatusLabels[status]}
                        {status === "received" && " · " + live.createdAt}
                        {status !== "received" && !done && " · simulated next"}
                      </span>
                    </li>
                  );
                })}
              </ol>

              {live.status === "cancelled" && (
                <p className="mt-2 text-[10.5px] uppercase tracking-[0.1em] text-[var(--sp-brand-ink)]">
                  Request cancelled
                </p>
              )}

              <Link
                href="/profile"
                onClick={closeSos}
                className="mt-4 flex h-10 w-full items-center justify-center rounded-xl text-[11px] uppercase tracking-[0.12em] text-[var(--sp-muted)]"
              >
                My assistance requests
              </Link>

              <button
                type="button"
                onClick={closeSos}
                className="mt-1 w-full py-1.5 text-[11px] uppercase tracking-[0.14em] text-[var(--sp-body)]"
              >
                Close
              </button>
            </div>
          )}

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[9.5px] uppercase tracking-[0.12em] text-[var(--sp-subtle)]">
            <AlertTriangle className="h-3 w-3" /> Demo build · request is simulated
          </p>
        </div>
      </div>
    </div>
  );
}
