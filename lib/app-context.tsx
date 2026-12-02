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
  const [sosState, setSosState] = useState<SosState>({ open: false });
  const timers = useRef<number[]>([]);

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
      setSosRequests((list) =>
        list.map((request) =>
          request.id === id && request.status !== "cancelled" ? { ...request, status } : request,
        ),
      );
    }, delay);
    timers.current.push(timer);
  }, []);

  const createSosRequest = useCallback(
    (input: NewSosInput): SosRequest => {
      const category = sosCategories.find((item) => item.id === input.categoryId) ?? sosCategories[5];
      const request: SosRequest = {
        id: `sos-${Date.now()}`,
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
      setSosRequests((list) => [request, ...list]);
      scheduleStatus(request.id, "acknowledged", 4200);
      scheduleStatus(request.id, "assigned", 9500);
      return request;
    },
    [scheduleStatus],
  );

  const cancelSosRequest = useCallback((id: string) => {
    setSosRequests((list) =>
      list.map((request) =>
        request.id === id ? { ...request, status: "cancelled" as const } : request,
      ),
    );
  }, []);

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
    setSosRequests([]);
    setSosState({ open: false });
    try {
      await savePassengerProfile(defaultPassengerProfile);
      setProfile(defaultPassengerProfile);
      setProfileStorageError(null);
    } catch (error) {
      setProfileStorageError("Could not reset the saved profile. Please try again.");
      throw error;
    }
  }, []);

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
