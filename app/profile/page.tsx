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
  ProfileIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { useApp } from "@/lib/app-context";
import { sosStatusLabels, type SosStatus } from "@/lib/data";
import type { PassengerProfile } from "@/lib/profile-storage";

const statusTone: Record<SosStatus, string> = {
  received: "border-[var(--sp-warning-line)]/40 bg-[var(--sp-orange-fill)]/10 text-[var(--sp-warning-ink)]",
  acknowledged: "border-[var(--sp-success-line)]/35 bg-[var(--sp-success-fill)]/10 text-[var(--sp-success-ink)]",
  assigned: "border-[var(--sp-success-line)]/50 bg-[var(--sp-success-fill)]/18 text-[var(--sp-success-ink)]",
  cancelled: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-subtle)]",
};

type ProfileFieldKey = Exclude<keyof PassengerProfile, "image">;
type ProfileField = {
  key: ProfileFieldKey;
  label: string;
  type: "text" | "email" | "tel" | "number";
  autoComplete?: string;
};

const profileFields: ProfileField[] = [
  { key: "name", label: "Full name", type: "text", autoComplete: "name" },
  { key: "age", label: "Age", type: "number" },
  { key: "address", label: "Address", type: "text", autoComplete: "street-address" },
  { key: "email", label: "Email", type: "email", autoComplete: "email" },
  { key: "phone", label: "Contact number", type: "tel", autoComplete: "tel" },
  { key: "emergencyContactName", label: "Emergency contact person", type: "text" },
  { key: "emergencyContactRelationship", label: "Relationship", type: "text" },
  { key: "emergencyContactPhone", label: "Emergency contact number", type: "tel" },
];

export default function ProfilePage() {
  const router = useRouter();
  const {
    profile,
    profileReady,
    profileStorageError,
    updateProfile,
    sosRequests,
    cancelSosRequest,
  } = useApp();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [draftProfile, setDraftProfile] = useState(profile);
  const [editError, setEditError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [readingImage, setReadingImage] = useState(false);

  return (
    <main className="page-rise">
      <Header align="center" right="settings" />

      <div className="space-y-3 px-4 pt-5">
        <div className="card relative overflow-hidden rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {profile.image ? (
                <img
                  src={profile.image}
                  alt={profile.name}
                  className="h-[92px] w-[92px] rounded-full border-2 border-[var(--sp-brand-line)]/40 object-cover shadow-[0_0_22px_rgba(255,60,60,.25)]"
                />
              ) : (
                <div
                  role="img"
                  aria-label={`${profile.name} profile image placeholder`}
                  className="grid h-[92px] w-[92px] place-items-center rounded-full border-2 border-[var(--sp-brand-line)]/40 bg-[var(--sp-tint)] text-[var(--sp-muted)] shadow-[0_0_22px_rgba(255,60,60,.25)]"
                >
                  <ProfileIcon className="h-14 w-14" />
                </div>
              )}
              <span className="ribbon absolute -bottom-1 right-0 grid h-8 w-8 place-items-center rounded-full border-2 border-[var(--sp-line)] text-[var(--sp-on-brand)]">
                <CameraIcon className="h-4 w-4" />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate font-display text-[26px] font-semibold uppercase leading-none tracking-[0.02em] text-[var(--sp-ink)]">
                  {profile.name}{profile.age ? `, ${profile.age}` : ""}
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
          <button
            type="button"
            onClick={() => {
              setDraftProfile(profile);
              setEditError(null);
              setEditOpen(true);
            }}
            disabled={!profileReady}
            className="mt-3 w-full rounded-xl border border-[var(--sp-brand-line)]/40 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-brand-ink)] active:scale-[.99]"
          >
            {profileReady ? "Edit profile" : "Loading saved profile..."}
          </button>
        </div>

        {profileStorageError && (
          <p role="alert" className="rounded-xl border border-[var(--sp-brand-line-strong)]/40 bg-[var(--sp-brand-fill)]/10 p-3 text-[11.5px] text-[var(--sp-body)]">
            {profileStorageError}
          </p>
        )}

        <div className="ribbon rounded-full py-1.5 text-center">
          <h2 className="font-display text-[16px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)]">
            Personal information
          </h2>
        </div>
        <div className="card space-y-2 rounded-2xl p-4">
          {profileFields.slice(2, 5).map((field) => (
            <div key={field.key} className="flex gap-2 text-[12.5px] leading-relaxed">
              <span className="shrink-0 font-semibold text-[var(--sp-ink)]">{field.label}:</span>
              <span className="min-w-0 text-[var(--sp-body)]">{profile[field.key]}</span>
            </div>
          ))}
        </div>

        <div className="ribbon rounded-full py-1.5 text-center">
          <h2 className="font-display text-[16px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-on-brand)]">
            Emergency contact
          </h2>
        </div>
        <div className="card space-y-2 rounded-2xl p-4">
          {profileFields.slice(5).map((field) => (
            <div key={field.key} className="flex gap-2 text-[12.5px] leading-relaxed">
              <span className="shrink-0 font-semibold text-[var(--sp-ink)]">{field.label}:</span>
              <span className="min-w-0 flex-1 text-[var(--sp-body)]">{profile[field.key]}</span>
              {field.key === "emergencyContactPhone" && (
                <a
                  href={`tel:${profile.emergencyContactPhone.replace(/\D/g, "")}`}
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
          Profile details and photos are saved in this browser on this device and persist after
          refresh. SOS requests are simulated and location is never read from the device. Nothing is
          uploaded; reset demo data from Settings to restore the sample profile.
        </p>
      </div>

      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit profile" subtitle="Personal and emergency contact details">
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const name = draftProfile.name.trim();
            if (!name) {
              setEditError("Enter a name to save your profile.");
              return;
            }
            const nextProfile = { ...draftProfile, name };
            setSavingProfile(true);
            setEditError(null);
            try {
              await updateProfile(nextProfile);
              setEditOpen(false);
            } catch (error) {
              console.error("Could not save the edited profile.", error);
              setEditError("Could not save your profile. Check browser storage and try again.");
            } finally {
              setSavingProfile(false);
            }
          }}
          className="space-y-4 pb-2"
        >
          <div className="flex flex-col items-center gap-3">
            {draftProfile.image ? (
              <img
                src={draftProfile.image}
                alt={`${draftProfile.name.trim() || "Profile"} photo preview`}
                className="h-24 w-24 rounded-full border-2 border-[var(--sp-brand-line)]/40 object-cover"
              />
            ) : (
              <div
                role="img"
                aria-label={`${draftProfile.name.trim() || "Profile"} photo placeholder`}
                className="grid h-24 w-24 place-items-center rounded-full border-2 border-[var(--sp-brand-line)]/40 bg-[var(--sp-tint)] text-[var(--sp-muted)]"
              >
                <ProfileIcon className="h-14 w-14" />
              </div>
            )}
            <label className="cursor-pointer rounded-full border border-[var(--sp-line-strong)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-body)]">
              Choose photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (!file) return;
                  if (!file.type.startsWith("image/")) {
                    setEditError("Choose an image file.");
                    return;
                  }
                  if (file.size > 5 * 1024 * 1024) {
                    setEditError("Choose an image smaller than 5 MB.");
                    return;
                  }
                  setReadingImage(true);
                  const reader = new FileReader();
                  reader.onload = () => {
                    setReadingImage(false);
                    if (typeof reader.result !== "string") {
                      setEditError("Could not read that image. Choose another file.");
                      return;
                    }
                    const image = reader.result;
                    setDraftProfile((current) => ({ ...current, image }));
                    setEditError(null);
                  };
                  reader.onerror = () => {
                    setReadingImage(false);
                    setEditError("Could not read that image. Choose another file.");
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            {readingImage && <p className="text-[11px] text-[var(--sp-muted)]">Loading photo...</p>}
          </div>
          <div className="no-scrollbar max-h-[42dvh] space-y-3 overflow-y-auto">
            {profileFields.map((field) => (
              <label key={field.key} className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-muted)]">
                  {field.label}
                </span>
                <input
                  type={field.type}
                  value={draftProfile[field.key]}
                  onChange={(event) =>
                    setDraftProfile((current) => ({
                      ...current,
                      [field.key]: event.target.value,
                    }))
                  }
                  required={field.key === "name"}
                  maxLength={
                    field.type === "number" ? undefined : field.key === "name" ? 60 : 120
                  }
                  min={field.type === "number" ? 0 : undefined}
                  max={field.type === "number" ? 120 : undefined}
                  autoComplete={field.autoComplete}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] px-3 text-[13px] text-[var(--sp-ink)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
                />
              </label>
            ))}
          </div>
          {editError && (
            <p role="alert" className="rounded-xl border border-[var(--sp-brand-line-strong)]/40 bg-[var(--sp-brand-fill)]/10 p-3 text-[11.5px] text-[var(--sp-body)]">
              {editError}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              disabled={savingProfile}
              className="h-11 rounded-xl border border-[var(--sp-line-strong)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-body)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProfile || readingImage || !profileReady}
              className="ribbon h-11 rounded-xl text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-on-brand)]"
            >
              {savingProfile ? "Saving..." : "Save profile"}
            </button>
          </div>
          <p className="text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
            Saved on this device and available after refresh. Profile details are not sent to an account or server.
          </p>
        </form>
      </Sheet>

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
