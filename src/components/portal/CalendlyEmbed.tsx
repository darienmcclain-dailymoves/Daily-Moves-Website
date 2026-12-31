import { useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface CalendlyEmbedProps {
  url: string;
  onEventScheduled?: () => void;
}

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: {
        url: string;
        parentElement: HTMLElement;
        prefill?: Record<string, string>;
        utm?: Record<string, string>;
      }) => void;
    };
  }
}

export function CalendlyEmbed({ url, onEventScheduled }: CalendlyEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const handleMessage = useCallback(
    (e: MessageEvent) => {
      if (
        e.origin === "https://calendly.com" &&
        e.data?.event === "calendly.event_scheduled"
      ) {
        onEventScheduled?.();
      }
    },
    [onEventScheduled]
  );

  useEffect(() => {
    // Load Calendly script
    const script = document.createElement("script");
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    document.body.appendChild(script);

    // Listen for Calendly events
    window.addEventListener("message", handleMessage);

    script.onload = () => {
      if (containerRef.current && window.Calendly) {
        window.Calendly.initInlineWidget({
          url: url,
          parentElement: containerRef.current,
          prefill: {
            name: user?.full_name || "",
            email: user?.email || "",
          },
        });
      }
    };

    return () => {
      window.removeEventListener("message", handleMessage);
      document.body.removeChild(script);
    };
  }, [url, handleMessage, user?.full_name, user?.email]);

  return (
    <div className="calendly-embed-container">
      <div
        ref={containerRef}
        className="calendly-inline-widget rounded-lg overflow-hidden"
        style={{ minWidth: "320px", height: "630px" }}
      />
      <link
        href="https://assets.calendly.com/assets/external/widget.css"
        rel="stylesheet"
      />
    </div>
  );
}
