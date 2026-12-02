"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "@/components/header";
import {
  AlertTriangle,
  CheckIcon,
  ChevronDown,
  ChevronRight,
  ClipboardIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { useApp } from "@/lib/app-context";
import {
  recoveryAftermath,
  recoveryPlans,
  type AftermathStatus,
  type RecoveryPlan,
} from "@/lib/data";

const phaseTone: Record<string, string> = {
  before: "border-[var(--sp-success-line)]/35 bg-[var(--sp-success-fill)]/10 text-[var(--sp-success-ink)]",
  during: "border-[var(--sp-brand-line-strong)]/45 bg-[var(--sp-brand-fill)]/12 text-[var(--sp-body)]",
  after: "border-[var(--sp-warning-line)]/35 bg-[var(--sp-warning-fill)]/10 text-[var(--sp-warning-ink)]",
};

const statusTone: Record<AftermathStatus, string> = {
  Open: "border-[var(--sp-success-line)]/40 bg-[var(--sp-success-fill)]/10 text-[var(--sp-success-ink)]",
  Partial: "border-[var(--sp-warning-line)]/40 bg-[var(--sp-warning-fill)]/10 text-[var(--sp-warning-ink)]",
  Closed: "border-[var(--sp-brand-line-strong)]/50 bg-[var(--sp-brand-fill)]/12 text-[var(--sp-brand-ink)]",
  Info: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-body)]",
};

export default function RecoveryPage() {
  const { openSos } = useApp();
  const [planId, setPlanId] = useState<RecoveryPlan["id"]>("earthquake");
  const [openPhase, setOpenPhase] = useState<string | null>("during");
  const [afterOpen, setAfterOpen] = useState(false);
  const plan = recoveryPlans.find((item) => item.id === planId) ?? recoveryPlans[0];
  const aftermath = recoveryAftermath[plan.id];

  return (
    <main className="page-rise">
      <Header title="Recovery plan" subtitle="After the incident" right="settings" />

      <div className="space-y-3 px-4 pt-4">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {recoveryPlans.map((item) => {
            const active = item.id === planId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPlanId(item.id);
                  setOpenPhase("during");
                  setAfterOpen(false);
                }}
                aria-pressed={active}
                className={`flex-1 shrink-0 rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/12"
                    : "border-[var(--sp-line)] bg-[var(--sp-tint)]"
                }`}
              >
                <span
                  className={`block font-display text-[15px] uppercase leading-tight tracking-[0.06em] ${
                    active ? "text-[var(--sp-ink)]" : "text-[var(--sp-muted)]"
                  }`}
                >
                  {item.title}
                </span>
                <span className="mt-1 block text-[10px] leading-snug text-[var(--sp-muted)]">
                  {item.summary}
                </span>
              </button>
            );
          })}
        </div>

        <div className="card rounded-2xl p-4">
          <p className="font-display text-[19px] uppercase tracking-[0.08em] text-[var(--sp-ink)]">
            {plan.title} recovery
          </p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--sp-muted)]">{plan.objective}</p>
        </div>

        <section className="rounded-2xl bg-[var(--sp-brand-strong)] p-4 text-[var(--sp-on-brand)]">
          <p className="flex items-center gap-2 font-display text-base uppercase tracking-[0.1em]">
            <AlertTriangle className="h-4 w-4" /> Right now
          </p>
          <ol className="mt-2 space-y-2.5">
            {plan.rightNow.map((step, index) => (
              <li key={step} className="flex gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--sp-track)] font-display text-[11px] font-semibold">
                  {index + 1}
                </span>
                <span className="text-[12px] leading-relaxed text-[var(--sp-on-brand)]">{step}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => openSos(plan.id === "medical" || plan.id === "fire" ? plan.id : undefined)}
            className="mt-3.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--sp-knob)] text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#8d0b16] active:scale-[.99]"
          >
            <ShieldCheckIcon className="h-4 w-4" />
            {plan.id === "medical"
              ? "Request medical help"
              : plan.id === "fire"
                ? "Report fire or smoke"
                : "Open SOS request"}
          </button>
        </section>

        <div className="space-y-2">
          {plan.phases.map((phase) => {
            const isOpen = openPhase === phase.id;
            return (
              <div key={phase.id} className="card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenPhase(isOpen ? null : phase.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 p-3.5 text-left"
                >
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] ${phaseTone[phase.id]}`}
                  >
                    {phase.label.split(" — ")[0]}
                  </span>
                  <span className="min-w-0 flex-1 font-display text-[15px] uppercase leading-tight tracking-[0.05em] text-[var(--sp-ink)]">
                    {phase.label.split(" — ")[1] ?? phase.label}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--sp-body)] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <ul className="animate-[rise_.2s_ease-out] space-y-3 border-t border-[var(--sp-line)] px-3.5 py-3">
                    {phase.items.map((item) => (
                      <li key={`${phase.id}-${item.area}`} className="border-l border-[var(--sp-line)] pl-3">
                        <p className="text-[12.5px] font-semibold text-[var(--sp-ink)]">{item.area}</p>
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--sp-muted)]">
                          {item.action}
                        </p>
                                                {item.responsible ? (
                          <p className="mt-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--sp-brand-ink)]">
                            {item.responsible}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <section className="card rounded-2xl p-4">
          <p className="flex items-center gap-2 font-display text-base uppercase tracking-[0.1em] text-[var(--sp-ink)]">
            <CheckIcon className="h-4 w-4" /> SafePass in this plan
          </p>
          <ul className="mt-2.5 space-y-2">
            {plan.integration.map((item) => (
              <li key={item} className="flex gap-2 text-[11.5px] leading-relaxed text-[var(--sp-body)]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sp-brand-soft-ink)]" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="card overflow-hidden rounded-2xl">
          <button
            type="button"
            onClick={() => setAfterOpen(!afterOpen)}
            aria-expanded={afterOpen}
            className="flex w-full items-start gap-3 p-4 text-left"
          >
            <span className="tile mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
              <CheckIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-base uppercase tracking-[0.08em] text-[var(--sp-ink)]">
                After the emergency
              </span>
              <span className="mt-1 block text-[11.5px] leading-relaxed text-[var(--sp-muted)]">
                {aftermath.summary}
              </span>
            </span>
            <ChevronDown
              className={`mt-1 h-4 w-4 shrink-0 text-[var(--sp-body)] transition-transform ${
                afterOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {afterOpen && (
            <div className="animate-[rise_.2s_ease-out] space-y-4 border-t border-[var(--sp-line)] px-4 py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-brand-ink)]">
                  Service updates
                </p>
                <ul className="mt-2 space-y-2.5">
                  {aftermath.updates.map((update) => (
                    <li key={update.id} className="border-l border-[var(--sp-line)] pl-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] uppercase tracking-[0.08em] text-[var(--sp-muted)]">
                          {update.label}
                        </span>
                        <span
                          className={`rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] ${statusTone[update.status]}`}
                        >
                          {update.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] font-semibold leading-snug text-[var(--sp-ink)]">
                        {update.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--sp-muted)]">
                        {update.body}
                      </p>
                      <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.06em] text-[var(--sp-subtle)]">
                        {update.updated}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-brand-ink)]">
                  Rebooking & travel
                </p>
                <ul className="mt-2 space-y-2">
                  {aftermath.rebooking.map((item) => (
                    <li key={item} className="flex gap-2 text-[11.5px] leading-relaxed text-[var(--sp-body)]">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sp-brand-soft-ink)]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-brand-ink)]">
                  Where to get help or file a report
                </p>
                <ul className="mt-2 space-y-2">
                  {aftermath.help.map((help) => (
                    <li key={help.id} className="rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3">
                      <p className="flex items-start gap-2 text-[12.5px] font-semibold text-[var(--sp-ink)]">
                        <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sp-brand-ink)]" />
                        {help.name}
                      </p>
                      <p className="mt-0.5 pl-6 text-[10px] uppercase tracking-[0.06em] text-[var(--sp-muted)]">
                        {help.place}
                      </p>
                      <p className="mt-1 pl-6 text-[11.5px] leading-relaxed text-[var(--sp-muted)]">
                        {help.detail}
                      </p>
                      {help.href ? (
                        <Link
                          href={help.href}
                          className="mt-2 ml-6 inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-body)]"
                        >
                          {help.href === "/navigate" ? "Directions" : "Hotlines"}
                          <ChevronRight className="h-3 w-3" />
                        </Link>
                      ) : help.sos ? (
                        <button
                          type="button"
                          onClick={() => openSos(help.sos)}
                          className="mt-2 ml-6 inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-body)]"
                        >
                          Request help
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-brand-ink)]">
                  Responsible personnel
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {aftermath.responsible.map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-[var(--sp-line)] bg-[var(--sp-tint)] px-2 py-0.5 text-[10px] text-[var(--sp-body)]"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-[9.5px] leading-relaxed text-[var(--sp-subtle)]">
                Simulated updates for this prototype — confirm real status with airport staff or your
                airline.
              </p>
            </div>
          )}
        </section>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="tel:5550199"
            className="card flex items-center gap-2.5 rounded-2xl p-3.5 active:scale-[.99]"
          >
            <span className="tile grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
              <PhoneIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[13px] uppercase tracking-[0.04em] text-[var(--sp-ink)]">
                Call 555-0199
              </span>
              <span className="block text-[10px] text-[var(--sp-muted)]">Mock assistance line</span>
            </span>
          </a>
          <Link
            href="/services"
            className="card flex items-center gap-2.5 rounded-2xl p-3.5 active:scale-[.99]"
          >
            <span className="tile grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
              <ClipboardIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1 font-display text-[13px] uppercase tracking-[0.04em] text-[var(--sp-ink)]">
                Services <ChevronRight className="h-3 w-3" />
              </span>
              <span className="block text-[10px] text-[var(--sp-muted)]">All hotlines</span>
            </span>
          </Link>
        </div>

        <p className="px-1 pb-2 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
          Adapted from the airport recovery plan (earthquake, fire, serious injury and medical
          emergency). Keep your boarding pass, baggage tags and any incident reference for airline
          and insurance claims. This is prototype content, not an approved airport procedure.
        </p>
      </div>
    </main>
  );
}
