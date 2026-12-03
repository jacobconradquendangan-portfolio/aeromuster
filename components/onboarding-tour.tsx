"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BellIcon,
  ExploreIcon,
  HomeIcon,
  MapPinIcon,
  XIcon,
} from "@/components/icons";

const completionKey = "safepass-onboarding-complete-v1";
const openTourEvent = "safepass:open-onboarding-tour";
const closeTourEvent = "safepass:close-onboarding-tour";

const tourSteps = [
  {
    title: "Start on Home",
    description: "See current notices, open the SafePass assistant, or jump to a main feature.",
    Icon: HomeIcon,
  },
  {
    title: "Find your way",
    description:
      "Use Explore to browse sample airport-area locations. Use Navigate to search gates and facilities.",
    Icon: ExploreIcon,
  },
  {
    title: "Review safety guidance",
    description:
      "Open the map or Evacuation for prototype guidance. The map is illustrative and does not show the real airport layout.",
    Icon: MapPinIcon,
  },
  {
    title: "Request assistance",
    description:
      "The red SOS button opens a simulated request. It does not call or contact airport staff.",
    Icon: AlertTriangle,
  },
  {
    title: "Check updates",
    description:
      "Read Notifications and open Settings to change text size, theme, or replay this tour.",
    Icon: BellIcon,
  },
];

export function startOnboardingTour() {
  window.dispatchEvent(new Event(openTourEvent));
}

export function dismissOnboardingTour() {
  window.dispatchEvent(new Event(closeTourEvent));
}

export default function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const finishTour = useCallback(() => {
    try {
      window.localStorage.setItem(completionKey, "complete");
    } catch (error) {
      console.error("Could not save SafePass tour completion.", error);
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      setStepIndex(0);
      setOpen(true);
    };
    const handleClose = () => finishTour();

    window.addEventListener(openTourEvent, handleOpen);
    window.addEventListener(closeTourEvent, handleClose);
    try {
      if (window.localStorage.getItem(completionKey) !== "complete") {
        setOpen(true);
      }
    } catch (error) {
      console.error("Could not read SafePass tour status.", error);
      setOpen(true);
    }

    return () => {
      window.removeEventListener(openTourEvent, handleOpen);
      window.removeEventListener(closeTourEvent, handleClose);
    };
  }, [finishTour]);

  useEffect(() => {
    if (!open) return;
    titleRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") finishTour();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [finishTour, open, stepIndex]);

  if (!open) return null;

  const step = tourSteps[stepIndex];
  const StepIcon = step.Icon;
  const isLastStep = stepIndex === tourSteps.length - 1;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center px-4 py-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[var(--sp-scrim)]/80 backdrop-blur-sm"
      />
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby="onboarding-tour-title"
        className="pointer-events-auto relative w-full max-w-[410px] rounded-3xl border border-[var(--sp-line-strong)] bg-[var(--sp-surface)] p-5 shadow-[0_24px_70px_rgba(0,0,0,.7)] animate-[fade-in_.2s_ease-out]"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sp-muted)]">
            SafePass quick tour · {stepIndex + 1} of {tourSteps.length}
          </p>
          <button
            type="button"
            onClick={finishTour}
            aria-label="Skip tour"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--sp-line)] bg-[var(--sp-tint)] text-[var(--sp-body)]"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-3 h-1 overflow-hidden rounded-full bg-[var(--sp-track)]"
          role="progressbar"
          aria-label="Tour progress"
          aria-valuemin={1}
          aria-valuemax={tourSteps.length}
          aria-valuenow={stepIndex + 1}
        >
          <div
            className="h-full rounded-full bg-[var(--sp-brand-fill)] transition-[width]"
            style={{ width: `${((stepIndex + 1) / tourSteps.length) * 100}%` }}
          />
        </div>

        <div className="mt-5 flex items-start gap-3">
          <span className="tile grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-[var(--sp-brand)]">
            <StepIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="onboarding-tour-title"
              ref={titleRef}
              tabIndex={-1}
              className="font-display text-2xl font-semibold uppercase tracking-[0.06em] text-[var(--sp-ink)] focus:outline-none"
            >
              {step.title}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--sp-body)]">
              {step.description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={finishTour}
            className="rounded-xl px-2 py-2 text-[11px] font-semibold text-[var(--sp-muted)]"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((current) => current - 1)}
                className="h-10 rounded-xl border border-[var(--sp-line)] px-3 text-[11px] font-semibold text-[var(--sp-body)]"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLastStep ? finishTour() : setStepIndex((current) => current + 1))}
              className="ribbon h-10 rounded-xl px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-on-brand)]"
            >
              {isLastStep ? "Finish" : "Next"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
