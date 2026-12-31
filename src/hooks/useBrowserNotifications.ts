import { useState, useCallback, useEffect } from "react";

type NotificationPermission = "default" | "granted" | "denied";

function getPermission(): NotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied";
  }
  return Notification.permission as NotificationPermission;
}

export function useBrowserNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>(getPermission);

  // Listen for permission changes (e.g. user changes in browser settings)
  useEffect(() => {
    const interval = setInterval(() => {
      const current = getPermission();
      setPermission((prev) => (prev !== current ? current : prev));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const isSupported = typeof window !== "undefined" && "Notification" in window;

  const requestPermission = useCallback(async () => {
    if (!isSupported) return "denied" as NotificationPermission;
    const result = await Notification.requestPermission();
    setPermission(result as NotificationPermission);
    return result as NotificationPermission;
  }, [isSupported]);

  const showNotification = useCallback(
    (title: string, body: string, onClick?: () => void) => {
      if (!isSupported || Notification.permission !== "granted") return;
      const n = new Notification(title, {
        body,
        icon: "/favicon.png",
      });
      if (onClick) {
        n.onclick = () => {
          window.focus();
          onClick();
          n.close();
        };
      }
    },
    [isSupported]
  );

  return { permission, isSupported, requestPermission, showNotification };
}
