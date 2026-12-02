"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  alertKinds,
  initialNotices,
  seededAdminLog,
  seededAlerts,
  sosCategories,
  type AdminLogEntry,
  type AirportAlert,
  type AlertKind,
  type AlertSeverity,
  type Notice,
  type Role,
  type SosRequest,
  type SosStatus,
} from "@/lib/data";
import {
  defaultPassengerProfile,
  loadPassengerProfile,
  savePassengerProfile,
  type PassengerProfile,
} from "@/lib/profile-storage";

type Settings = { alerts: boolean; largeText: boolean };

export type Theme = "light" | "dark";

export type NewAlertInput = {
  kind: AlertKind;
  severity: AlertSeverity;
  headline: string;
  instructions: string;
  area: string;
  source: string;
  test: boolean;
};

export type NewSosInput = {
  categoryId: string;
  description: string;
  location: string;
  notifyContact: boolean;
  channel: "call" | "message";
};

type SosState = { open: boolean; categoryId?: string };
type SosSyncMessage =
  | { type: "snapshot-request" }
  | { type: "snapshot"; requests: SosRequest[] }
  | { type: "upsert"; request: SosRequest }
  | { type: "clear" };

function isSosRequest(value: unknown): value is SosRequest {
  if (!value || typeof value !== "object") return false;
  const request = value as Record<string, unknown>;
  return (
    typeof request.id === "string" &&
    typeof request.ref === "string" &&
    typeof request.categoryId === "string" &&
    typeof request.categoryLabel === "string" &&
    typeof request.routedTo === "string" &&
    typeof request.description === "string" &&
    typeof request.location === "string" &&
    typeof request.notifyContact === "boolean" &&
    (request.channel === "call" || request.channel === "message") &&
    typeof request.createdAt === "string" &&
    (request.status === "received" ||
      request.status === "acknowledged" ||
      request.status === "assigned" ||
      request.status === "cancelled")
  );
}

function parseSosSyncMessage(value: unknown): SosSyncMessage | null {
  if (!value || typeof value !== "object") return null;
  const message = value as Record<string, unknown>;

  if (message.type === "snapshot-request" || message.type === "clear") {
    return { type: message.type };
  }
  if (message.type === "upsert" && isSosRequest(message.request)) {
    return { type: "upsert", request: message.request };
  }
  if (
    message.type === "snapshot" &&
    Array.isArray(message.requests) &&
    message.requests.every(isSosRequest)
  ) {
    return { type: "snapshot", requests: message.requests };
  }
  return null;
}

function upsertSosRequest(requests: SosRequest[], nextRequest: SosRequest): SosRequest[] {
  const exists = requests.some((request) => request.id === nextRequest.id);
  return exists
    ? requests.map((request) => (request.id === nextRequest.id ? nextRequest : request))
    : [nextRequest, ...requests];
}

type AppState = {
  notices: Notice[];
  unread: number;
  markAllRead: () => void;
  settings: Settings;
  toggleSetting: (key: keyof Settings) => void;
  theme: Theme;
  toggleTheme: () => void;
  alerts: AirportAlert[];
  adminLog: AdminLogEntry[];
  publishAlert: (input: NewAlertInput) => AirportAlert;
  acknowledgeAlert: (id: string) => void;
  role: Role;
  setRole: (role: Role) => void;
  profile: PassengerProfile;
  profileReady: boolean;
  profileStorageError: string | null;
  updateProfile: (profile: PassengerProfile) => Promise<void>;
  sosRequests: SosRequest[];
  sosCrossTabSyncAvailable: boolean;
  createSosRequest: (input: NewSosInput) => SosRequest;
  cancelSosRequest: (id: string) => void;
  sosOpen: boolean;
  sosCategoryId?: string;
  openSos: (categoryId?: string) => void;
  closeSos: () => void;
  resetDemoData: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

const defaultSettings: Settings = { alerts: true, largeText: false };

function stamp(): string {
  const now = new Date();
  return `Today · ${now.toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })}`;
}

function reference(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `SAFE-${year}-${suffix}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [theme, setTheme] = useState<Theme>("light");
  const [alerts, setAlerts] = useState<AirportAlert[]>(seededAlerts);
  const [adminLog, setAdminLog] = useState<AdminLogEntry[]>(seededAdminLog);
  const [role, setRole] = useState<Role>("passenger");
  const [profile, setProfile] = useState<PassengerProfile>(defaultPassengerProfile);
  const [profileReady, setProfileReady] = useState(false);
  const [profileStorageError, setProfileStorageError] = useState<string | null>(null);
  const [sosRequests, setSosRequests] = useState<SosRequest[]>([]);
  const [sosCrossTabSyncAvailable, setSosCrossTabSyncAvailable] = useState(false);
  const [sosState, setSosState] = useState<SosState>({ open: false });
  const timers = useRef<number[]>([]);
  const sosRequestsRef = useRef(sosRequests);
  const sosChannel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("large-text", settings.largeText);
  }, [settings.largeText]);

  // Light is the default palette; the dark theme is an opt-in class on <html>.
  useEffect(() => {
    document.documentElement.classList.toggle("theme-dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    let active = true;

    loadPassengerProfile()
      .then((savedProfile) => {
        if (active) setProfile(savedProfile);
      })
      .catch((error: unknown) => {
        console.error("Could not load saved profile.", error);
        if (active) {
          setProfileStorageError("Could not load the saved profile. You can try editing and saving it again.");
        }
      })
      .finally(() => {
        if (active) setProfileReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel("safepass-sos-requests");
    sosChannel.current = channel;
    setSosCrossTabSyncAvailable(true);
    channel.onmessage = (event: MessageEvent<unknown>) => {
      const message = parseSosSyncMessage(event.data);
      if (!message) return;

      if (message.type === "snapshot-request") {
        channel.postMessage({ type: "snapshot", requests: sosRequestsRef.current });
      } else if (message.type === "snapshot") {
        const merged = message.requests.reduce(upsertSosRequest, sosRequestsRef.current);
        sosRequestsRef.current = merged;
        setSosRequests(merged);
      } else if (message.type === "upsert") {
        const updated = upsertSosRequest(sosRequestsRef.current, message.request);
        sosRequestsRef.current = updated;
        setSosRequests(updated);
      } else {
        timers.current.forEach((timer) => window.clearTimeout(timer));
        timers.current = [];
        sosRequestsRef.current = [];
        setSosRequests([]);
      }
    };
    channel.postMessage({ type: "snapshot-request" });

    return () => {
      channel.close();
      sosChannel.current = null;
    };
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const markAllRead = useCallback(() => {
    setNotices((list) => list.map((notice) => ({ ...notice, read: true })));
  }, []);

  const toggleSetting = useCallback((key: keyof Settings) => {
    setSettings((current) => ({ ...current, [key]: !current[key] }));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }, []);

  const updateProfile = useCallback(async (nextProfile: PassengerProfile) => {
    try {
      await savePassengerProfile(nextProfile);
    } catch (error) {
      setProfileStorageError("Could not save your profile. Check browser storage and try again.");
      throw error;
    }
    setProfile(nextProfile);
    setProfileStorageError(null);
  }, []);

  const acknowledgeAlert = useCallback((id: string) => {
    setAlerts((list) =>
      list.map((alert) =>
        alert.id === id && !alert.acknowledged
          ? { ...alert, acknowledged: true, ackCount: Math.min(alert.reached, alert.ackCount + 1) }
          : alert,
      ),
    );
  }, []);

  const publishAlert = useCallback((input: NewAlertInput): AirportAlert => {
    const kind = alertKinds.find((item) => item.id === input.kind);
    const alert: AirportAlert = {
      id: `alert-${Date.now()}`,
      kind: input.kind,
      kindLabel: kind?.label ?? "Alert",
      severity: input.severity,
      headline: input.headline.trim(),
      instructions: input.instructions.trim(),
      area: input.area.trim() || "Terminal 3",
      source: input.source.trim() || kind?.defaultSource || "CRK Airport Operations",
      issuedAt: stamp(),
      test: input.test,
      acknowledged: false,
      reached: input.test ? 1480 : 2130,
      ackCount: 0,
    };

    setAlerts((list) => [alert, ...list]);
    setAdminLog((log) => [
      {
        id: `log-${Date.now()}`,
        at: alert.issuedAt,
        actor: "M. Santos · Alert administrator",
        action: input.test ? "Sent test alert" : "Published alert",
        detail: `${alert.headline} · ${alert.area}`,
      },
      ...log,
    ]);
    setNotices((list) => [
      {
        id: `n-${alert.id}`,
        title: alert.headline,
        body: alert.instructions,
        time: "Just now",
        category: alert.severity === "info" ? "Notice" : "Emergency",
        read: false,
      },
      ...list,
    ]);
    return alert;
  }, []);

  const scheduleStatus = useCallback((id: string, status: SosStatus, delay: number) => {
    const timer = window.setTimeout(() => {
      const request = sosRequestsRef.current.find((item) => item.id === id);
      if (request && request.status !== "cancelled") {
        const updated = { ...request, status };
        sosRequestsRef.current = upsertSosRequest(sosRequestsRef.current, updated);
        setSosRequests(sosRequestsRef.current);
        sosChannel.current?.postMessage({ type: "upsert", request: updated });
      }
    }, delay);
    timers.current.push(timer);
  }, []);

  const publishSosRequest = useCallback((request: SosRequest) => {
    sosRequestsRef.current = upsertSosRequest(sosRequestsRef.current, request);
    setSosRequests(sosRequestsRef.current);
    sosChannel.current?.postMessage({ type: "upsert", request });
  }, []);

  const clearSosRequests = useCallback(() => {
    sosRequestsRef.current = [];
    setSosRequests([]);
    sosChannel.current?.postMessage({ type: "clear" });
  }, []);

  const createSosRequest = useCallback(
    (input: NewSosInput): SosRequest => {
      const category = sosCategories.find((item) => item.id === input.categoryId) ?? sosCategories[5];
      const request: SosRequest = {
        id: `sos-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ref: reference(),
        categoryId: category.id,
        categoryLabel: category.label,
        routedTo: category.routedTo,
        description: input.description.trim(),
        location: input.location.trim() || "Terminal 3",
        notifyContact: input.notifyContact,
        channel: input.channel,
        createdAt: stamp(),
        status: "received",
      };
      publishSosRequest(request);
      scheduleStatus(request.id, "acknowledged", 4200);
      scheduleStatus(request.id, "assigned", 9500);
      return request;
    },
    [publishSosRequest, scheduleStatus],
  );

  const cancelSosRequest = useCallback((id: string) => {
    const request = sosRequestsRef.current.find((item) => item.id === id);
    if (request) publishSosRequest({ ...request, status: "cancelled" });
  }, [publishSosRequest]);

  const openSos = useCallback((categoryId?: string) => {
    setSosState({ open: true, categoryId });
  }, []);

  const closeSos = useCallback(() => {
    setSosState((current) => ({ ...current, open: false }));
  }, []);

  const resetDemoData = useCallback(async () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setNotices(initialNotices);
    setAlerts(seededAlerts);
    setAdminLog(seededAdminLog);
    setSettings(defaultSettings);
    setTheme("light");
    setRole("passenger");
    clearSosRequests();
    setSosState({ open: false });
    try {
      await savePassengerProfile(defaultPassengerProfile);
      setProfile(defaultPassengerProfile);
      setProfileStorageError(null);
    } catch (error) {
      setProfileStorageError("Could not reset the saved profile. Please try again.");
      throw error;
    }
  }, [clearSosRequests]);

  const unread = notices.filter((notice) => !notice.read).length;

  const value = useMemo(
    () => ({
      notices,
      unread,
      markAllRead,
      settings,
      toggleSetting,
      theme,
      toggleTheme,
      alerts,
      adminLog,
      publishAlert,
      acknowledgeAlert,
      role,
      setRole,
      profile,
      profileReady,
      profileStorageError,
      updateProfile,
      sosRequests,
      sosCrossTabSyncAvailable,
      createSosRequest,
      cancelSosRequest,
      sosOpen: sosState.open,
      sosCategoryId: sosState.categoryId,
      openSos,
      closeSos,
      resetDemoData,
    }),
    [
      notices,
      unread,
      markAllRead,
      settings,
      toggleSetting,
      theme,
      toggleTheme,
      alerts,
      adminLog,
      publishAlert,
      acknowledgeAlert,
      role,
      profile,
      profileReady,
      profileStorageError,
      updateProfile,
      sosRequests,
      sosCrossTabSyncAvailable,
      createSosRequest,
      cancelSosRequest,
      sosState,
      openSos,
      closeSos,
      resetDemoData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
