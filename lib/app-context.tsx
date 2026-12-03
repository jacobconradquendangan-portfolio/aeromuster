"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  alertKinds,
  alertSeverities,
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

export type ChatTranscriptMessage = {
  id: number;
  from: "bot" | "user";
  text: string;
  sections?: { label: string; text: string }[];
  links?: { href: string; label: string }[];
  suggestions?: string[];
  showCommands?: boolean;
};

export type ChatLanguage = "en" | "tl";

type ChatTranscriptState = {
  messages: ChatTranscriptMessage[];
  setMessages: Dispatch<SetStateAction<ChatTranscriptMessage[]>>;
  language: ChatLanguage;
  setLanguage: Dispatch<SetStateAction<ChatLanguage>>;
};

export type Theme = "light" | "dark";

export type NewAlertInput = {
  kind: AlertKind;
  severity: AlertSeverity;
  notificationCategory: Notice["category"];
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
type AdminAlertSyncMessage =
  | { type: "snapshot-request" }
  | {
      type: "snapshot";
      alerts: AirportAlert[];
      notices: Notice[];
      adminLog: AdminLogEntry[];
    }
  | { type: "published"; alert: AirportAlert; notice: Notice; logEntry: AdminLogEntry }
  | { type: "acknowledged"; alertId: string }
  | { type: "notice-read"; noticeId: string }
  | { type: "reset" };
type PersistedAlertState = {
  version: 1;
  alerts: AirportAlert[];
  notices: Notice[];
  adminLog: AdminLogEntry[];
};

const alertStateStorageKey = "safepass-alert-state-v1";
const themeStorageKey = "safepass-theme";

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

function isAirportAlert(value: unknown): value is AirportAlert {
  if (!value || typeof value !== "object") return false;
  const alert = value as Record<string, unknown>;
  return (
    typeof alert.id === "string" &&
    alertKinds.some((kind) => kind.id === alert.kind) &&
    typeof alert.kindLabel === "string" &&
    alertSeverities.some((severity) => severity.id === alert.severity) &&
    typeof alert.headline === "string" &&
    typeof alert.instructions === "string" &&
    typeof alert.area === "string" &&
    typeof alert.source === "string" &&
    typeof alert.issuedAt === "string" &&
    typeof alert.test === "boolean" &&
    typeof alert.acknowledged === "boolean" &&
    typeof alert.reached === "number" &&
    typeof alert.ackCount === "number"
  );
}

function isNotice(value: unknown): value is Notice {
  if (!value || typeof value !== "object") return false;
  const notice = value as Record<string, unknown>;
  return (
    typeof notice.id === "string" &&
    typeof notice.title === "string" &&
    typeof notice.body === "string" &&
    typeof notice.time === "string" &&
    (notice.category === "Emergency" ||
      notice.category === "Advisory" ||
      notice.category === "Notice") &&
    typeof notice.read === "boolean"
  );
}

function isAdminLogEntry(value: unknown): value is AdminLogEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    typeof entry.at === "string" &&
    typeof entry.actor === "string" &&
    typeof entry.action === "string" &&
    typeof entry.detail === "string"
  );
}

function parseAdminAlertSyncMessage(value: unknown): AdminAlertSyncMessage | null {
  if (!value || typeof value !== "object") return null;
  const message = value as Record<string, unknown>;

  if (
    message.type === "snapshot-request" ||
    message.type === "reset"
  ) {
    return { type: message.type };
  }
  if (message.type === "notice-read" && typeof message.noticeId === "string") {
    return { type: "notice-read", noticeId: message.noticeId };
  }
  if (
    message.type === "snapshot" &&
    Array.isArray(message.alerts) &&
    message.alerts.every(isAirportAlert) &&
    Array.isArray(message.notices) &&
    message.notices.every(isNotice) &&
    Array.isArray(message.adminLog) &&
    message.adminLog.every(isAdminLogEntry)
  ) {
    return {
      type: "snapshot",
      alerts: message.alerts,
      notices: message.notices,
      adminLog: message.adminLog,
    };
  }
  if (
    message.type === "published" &&
    isAirportAlert(message.alert) &&
    isNotice(message.notice) &&
    isAdminLogEntry(message.logEntry)
  ) {
    return {
      type: "published",
      alert: message.alert,
      notice: message.notice,
      logEntry: message.logEntry,
    };
  }
  if (message.type === "acknowledged" && typeof message.alertId === "string") {
    return { type: "acknowledged", alertId: message.alertId };
  }
  return null;
}

// Snapshots saved before the terminal rename still carry the old name; keep restored
// alerts and notices consistent with the current CRK terminal naming.
const terminalNameFixes: Array<[from: string, to: string]> = [["Terminal 3", "Terminal 1"]];

function applyTerminalNameFixes<T>(value: T): T {
  if (typeof value === "string") {
    let text: string = value;
    for (const [from, to] of terminalNameFixes) {
      text = text.split(from).join(to);
    }
    return text as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => applyTerminalNameFixes(item)) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, applyTerminalNameFixes(item)]),
    ) as T;
  }
  return value;
}

function parsePersistedAlertState(value: string | null): PersistedAlertState | null {
  if (!value) return null;

  const parsed: unknown = JSON.parse(value);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Saved alert state is not an object.");
  }
  const state = parsed as Record<string, unknown>;
  const snapshot = parseAdminAlertSyncMessage({ ...state, type: "snapshot" });
  if (state.version !== 1 || !snapshot || snapshot.type !== "snapshot") {
    throw new Error("Saved alert state has an unsupported version or invalid data.");
  }
  return applyTerminalNameFixes({
    version: 1,
    alerts: snapshot.alerts,
    notices: snapshot.notices,
    adminLog: snapshot.adminLog,
  });
}

function upsertSosRequest(requests: SosRequest[], nextRequest: SosRequest): SosRequest[] {
  const exists = requests.some((request) => request.id === nextRequest.id);
  return exists
    ? requests.map((request) => (request.id === nextRequest.id ? nextRequest : request))
    : [nextRequest, ...requests];
}

function upsertById<T extends { id: string }>(items: T[], nextItem: T): T[] {
  return items.some((item) => item.id === nextItem.id)
    ? items.map((item) => (item.id === nextItem.id ? nextItem : item))
    : [nextItem, ...items];
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const currentById = new Map(current.map((item) => [item.id, item]));
  const incomingIds = new Set(incoming.map((item) => item.id));
  return [
    ...incoming.map((item) => {
      const existing = currentById.get(item.id);
      return existing ? { ...existing, ...item } : item;
    }),
    ...current.filter((item) => !incomingIds.has(item.id)),
  ];
}

type AppState = {
  notices: Notice[];
  unread: number;
  alertStateReady: boolean;
  alertStorageError: string | null;
  markNoticeRead: (noticeId: string) => void;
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
const ChatTranscriptContext = createContext<ChatTranscriptState | null>(null);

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
  const [chatMessages, setChatMessages] = useState<ChatTranscriptMessage[]>([]);
  const [chatLanguage, setChatLanguage] = useState<ChatLanguage>("en");
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [theme, setTheme] = useState<Theme>("light");
  const [themeRestored, setThemeRestored] = useState(false);
  const [alerts, setAlerts] = useState<AirportAlert[]>(seededAlerts);
  const [adminLog, setAdminLog] = useState<AdminLogEntry[]>(seededAdminLog);
  const [alertStateReady, setAlertStateReady] = useState(false);
  const [alertStorageError, setAlertStorageError] = useState<string | null>(null);
  const [alertStorageRestoreError, setAlertStorageRestoreError] = useState<string | null>(null);
  const [role, setRole] = useState<Role>("passenger");
  const [profile, setProfile] = useState<PassengerProfile>(defaultPassengerProfile);
  const [profileReady, setProfileReady] = useState(false);
  const [profileStorageError, setProfileStorageError] = useState<string | null>(null);
  const [sosRequests, setSosRequests] = useState<SosRequest[]>([]);
  const [sosCrossTabSyncAvailable, setSosCrossTabSyncAvailable] = useState(false);
  const [sosState, setSosState] = useState<SosState>({ open: false });
  const timers = useRef<number[]>([]);
  const noticesRef = useRef(notices);
  const alertsRef = useRef(alerts);
  const adminLogRef = useRef(adminLog);
  const alertChannel = useRef<BroadcastChannel | null>(null);
  const sosRequestsRef = useRef(sosRequests);
  const sosChannel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("large-text", settings.largeText);
  }, [settings.largeText]);

  // Light is the default palette; the dark theme is an opt-in class on <html>.
  // The choice is kept in localStorage so a reload or hard navigation does not
  // drop the passenger back into light mode.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(themeStorageKey);
      if (saved === "dark" || saved === "light") setTheme(saved);
    } catch (error) {
      console.error("Could not restore the saved theme.", error);
    } finally {
      setThemeRestored(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-dark", theme === "dark");
    if (!themeRestored) return;

    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  }, [theme, themeRestored]);

  useEffect(() => {
    try {
      const savedState = parsePersistedAlertState(
        window.localStorage.getItem(alertStateStorageKey),
      );
      if (savedState) {
        alertsRef.current = savedState.alerts;
        noticesRef.current = savedState.notices;
        adminLogRef.current = savedState.adminLog;
        setAlerts(savedState.alerts);
        setNotices(savedState.notices);
        setAdminLog(savedState.adminLog);
      }
    } catch (error) {
      console.error("Could not restore saved alerts and notifications.", error);
      setAlertStorageRestoreError(
        "Saved alerts and notifications could not be restored from this browser.",
      );
    } finally {
      setAlertStateReady(true);
    }
  }, []);

  useEffect(() => {
    if (!alertStateReady) return;

    try {
      const savedState: PersistedAlertState = {
        version: 1,
        alerts,
        notices,
        adminLog,
      };
      window.localStorage.setItem(alertStateStorageKey, JSON.stringify(savedState));
      setAlertStorageError(null);
    } catch (error) {
      console.error("Could not save alerts and notification state.", error);
      setAlertStorageError("Alerts and notification state could not be saved in this browser.");
    }
  }, [alertStateReady, alerts, notices, adminLog]);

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

  useEffect(() => {
    if (!alertStateReady || typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel("safepass-admin-alerts");
    alertChannel.current = channel;
    channel.onmessage = (event: MessageEvent<unknown>) => {
      const message = parseAdminAlertSyncMessage(event.data);
      if (!message) return;

      if (message.type === "snapshot-request") {
        channel.postMessage({
          type: "snapshot",
          alerts: alertsRef.current,
          notices: noticesRef.current,
          adminLog: adminLogRef.current,
        });
      } else if (message.type === "snapshot") {
        const mergedAlerts = mergeById(alertsRef.current, message.alerts).map((alert) => {
          const current = alertsRef.current.find((item) => item.id === alert.id);
          return current?.acknowledged && !alert.acknowledged
            ? {
                ...alert,
                acknowledged: true,
                ackCount: Math.max(current.ackCount, alert.ackCount),
              }
            : alert;
        });
        const mergedNotices = mergeById(noticesRef.current, message.notices).map((notice) => {
          const current = noticesRef.current.find((item) => item.id === notice.id);
          return current?.read && !notice.read ? { ...notice, read: true } : notice;
        });
        const mergedAdminLog = mergeById(adminLogRef.current, message.adminLog);
        alertsRef.current = mergedAlerts;
        noticesRef.current = mergedNotices;
        adminLogRef.current = mergedAdminLog;
        setAlerts(mergedAlerts);
        setNotices(mergedNotices);
        setAdminLog(mergedAdminLog);
      } else if (message.type === "published") {
        const currentNotice = noticesRef.current.find((item) => item.id === message.notice.id);
        const notice = currentNotice?.read ? { ...message.notice, read: true } : message.notice;
        const nextAlerts = upsertById(alertsRef.current, message.alert);
        const nextNotices = upsertById(noticesRef.current, notice);
        const nextAdminLog = upsertById(adminLogRef.current, message.logEntry);
        alertsRef.current = nextAlerts;
        noticesRef.current = nextNotices;
        adminLogRef.current = nextAdminLog;
        setAlerts(nextAlerts);
        setNotices(nextNotices);
        setAdminLog(nextAdminLog);
      } else if (message.type === "acknowledged") {
        const nextAlerts = alertsRef.current.map((alert) =>
          alert.id === message.alertId && !alert.acknowledged
            ? {
                ...alert,
                acknowledged: true,
                ackCount: Math.min(alert.reached, alert.ackCount + 1),
              }
            : alert,
        );
        alertsRef.current = nextAlerts;
        setAlerts(nextAlerts);
      } else if (message.type === "notice-read") {
        const nextNotices = noticesRef.current.map((notice) =>
          notice.id === message.noticeId ? { ...notice, read: true } : notice,
        );
        noticesRef.current = nextNotices;
        setNotices(nextNotices);
      } else {
        noticesRef.current = initialNotices;
        alertsRef.current = seededAlerts;
        adminLogRef.current = seededAdminLog;
        setNotices(initialNotices);
        setAlerts(seededAlerts);
        setAdminLog(seededAdminLog);
      }
    };
    channel.postMessage({ type: "snapshot-request" });

    return () => {
      channel.close();
      alertChannel.current = null;
    };
  }, [alertStateReady]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const markNoticeRead = useCallback((noticeId: string) => {
    const notice = noticesRef.current.find((item) => item.id === noticeId);
    if (!notice || notice.read) return;

    const updated = noticesRef.current.map((item) =>
      item.id === noticeId ? { ...item, read: true } : item,
    );
    noticesRef.current = updated;
    setNotices(updated);
    alertChannel.current?.postMessage({ type: "notice-read", noticeId });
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
    const current = alertsRef.current.find((alert) => alert.id === id);
    if (!current || current.acknowledged) return;

    const acknowledged = {
      ...current,
      acknowledged: true,
      ackCount: Math.min(current.reached, current.ackCount + 1),
    };
    const updated = upsertById(alertsRef.current, acknowledged);
    alertsRef.current = updated;
    setAlerts(updated);
    alertChannel.current?.postMessage({ type: "acknowledged", alertId: id });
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
      area: input.area.trim() || "Terminal 1",
      source: input.source.trim() || kind?.defaultSource || "CRK Airport Operations",
      issuedAt: stamp(),
      test: input.test,
      acknowledged: false,
      reached: input.test ? 1480 : 2130,
      ackCount: 0,
    };
    const logEntry: AdminLogEntry = {
      id: `log-${alert.id}`,
      at: alert.issuedAt,
      actor: "M. Santos · Alert administrator",
      action: input.test ? "Sent test alert" : "Published alert",
      detail: `${alert.headline} · ${alert.area}`,
    };
    const notice: Notice = {
      id: `n-${alert.id}`,
      title: alert.headline,
      body: alert.instructions,
      time: "Just now",
      category: input.notificationCategory,
      read: false,
    };

    const nextAlerts = upsertById(alertsRef.current, alert);
    const nextAdminLog = upsertById(adminLogRef.current, logEntry);
    const nextNotices = upsertById(noticesRef.current, notice);
    alertsRef.current = nextAlerts;
    adminLogRef.current = nextAdminLog;
    noticesRef.current = nextNotices;
    setAlerts(nextAlerts);
    setAdminLog(nextAdminLog);
    setNotices(nextNotices);
    alertChannel.current?.postMessage({ type: "published", alert, notice, logEntry });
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
        location: input.location.trim() || "Terminal 1",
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
    noticesRef.current = initialNotices;
    alertsRef.current = seededAlerts;
    adminLogRef.current = seededAdminLog;
    setNotices(initialNotices);
    setAlerts(seededAlerts);
    setAdminLog(seededAdminLog);
    alertChannel.current?.postMessage({ type: "reset" });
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
  const alertStorageErrorMessage =
    alertStorageRestoreError && alertStorageError
      ? `${alertStorageRestoreError} ${alertStorageError}`
      : alertStorageRestoreError ?? alertStorageError;

  const value = useMemo(
    () => ({
      notices,
      unread,
      alertStateReady,
      alertStorageError: alertStorageErrorMessage,
      markNoticeRead,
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
      alertStateReady,
      alertStorageErrorMessage,
      markNoticeRead,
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

  const chatTranscript = useMemo(
    () => ({
      messages: chatMessages,
      setMessages: setChatMessages,
      language: chatLanguage,
      setLanguage: setChatLanguage,
    }),
    [chatLanguage, chatMessages],
  );

  return (
    <AppContext.Provider value={value}>
      <ChatTranscriptContext.Provider value={chatTranscript}>
        {children}
      </ChatTranscriptContext.Provider>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}

export function useChatTranscript() {
  const context = useContext(ChatTranscriptContext);
  if (!context) throw new Error("useChatTranscript must be used inside AppProvider");
  return context;
}
