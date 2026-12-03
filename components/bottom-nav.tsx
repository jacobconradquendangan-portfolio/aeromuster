"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellIcon, ExploreIcon, HomeIcon, ProfileIcon, AlertTriangle } from "@/components/icons";
import { dismissOnboardingTour } from "@/components/onboarding-tour";
import SosOverlay from "@/components/sos-overlay";
import { useApp } from "@/lib/app-context";

const links = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/explore", label: "Explore", Icon: ExploreIcon },
  null,
  { href: "/notifications", label: "Notification", Icon: BellIcon },
  { href: "/profile", label: "Profile", Icon: ProfileIcon },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  const { unread, alertStateReady, openSos } = useApp();
  const activeIndex = links.findIndex((item) => item?.href === pathname);

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="fixed bottom-0 left-1/2 z-40 w-full max-w-[440px] -translate-x-1/2 rounded-t-2xl border-t border-[var(--sp-line)] bg-[var(--sp-bg)]/95 px-2 pb-[calc(env(safe-area-inset-bottom)+6px)] pt-2 shadow-[0_-8px_24px_rgba(36,16,16,.14)] backdrop-blur-xl"
      >
        <div className="relative grid min-h-[54px] grid-cols-5 items-end">
          {activeIndex >= 0 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-0 z-0 flex w-1/5 justify-center transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(${activeIndex * 100}%)` }}
            >
              <span className="h-[3px] w-8 rounded-full bg-[var(--sp-brand-fill)]" />
            </span>
          )}
          {links.map((item) => {
            if (!item) {
              return (
                <div key="sos-slot" className="relative z-20 h-full">
                  <button
                    type="button"
                    onClick={() => {
                      dismissOnboardingTour();
                      openSos();
                    }}
                    aria-label="Send an emergency assistance request"
                    className="fab-ring absolute -top-[52px] left-1/2 grid h-[76px] w-[76px] -translate-x-1/2 place-items-center rounded-full border border-[var(--sp-line-strong)] transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-95 motion-reduce:transition-none"
                  >
                    <span className="absolute inset-0 animate-[sos-pulse_2.6s_ease-out_infinite] rounded-full bg-[var(--sp-brand-fill)]/40" />
                    <span className="fab-glow relative flex h-[58px] w-[58px] items-center justify-center rounded-full">
                      <AlertTriangle className="block h-8 w-8 shrink-0 text-[var(--sp-on-brand)]" />
                    </span>
                  </button>
                </div>
              );
            }

            const active = pathname === item.href;
            const { Icon } = item;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative z-10 flex flex-col items-center gap-1 rounded-xl pb-1 pt-1.5 transition-colors duration-200 motion-reduce:transition-none ${
                  active ? "text-[var(--sp-brand-ink)]" : "text-[var(--sp-body)]"
                }`}
              >
                <span
                  className={`relative grid h-9 w-10 place-items-center rounded-full transition-colors duration-200 motion-reduce:transition-none ${
                    active ? "bg-[var(--sp-brand-fill)]/10" : ""
                  }`}
                >
                  <Icon
                    className={`h-[26px] w-[26px] ${
                      active ? "animate-[nav-settle_.28s_ease-out]" : ""
                    }`}
                  />
                  {item.href === "/notifications" && alertStateReady && unread > 0 && (
                    <span className="absolute -right-1.5 -top-1 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-[var(--sp-brand-fill)] px-1 text-[9px] font-bold leading-none text-[var(--sp-on-brand)] ring-2 ring-[var(--sp-bg)]">
                      {unread}
                    </span>
                  )}
                </span>
                <span className="font-display text-[12px] uppercase leading-none tracking-[0.06em]">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
      <SosOverlay />
    </>
  );
}
