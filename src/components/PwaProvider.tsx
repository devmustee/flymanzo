"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Share, X } from "lucide-react";
import { useKeyboardOpen } from "@/hooks/useKeyboardOpen";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const HIDE_ON_PATHS = ["/passenger-details", "/overviewAndpayment"];

export function PwaProvider() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const keyboardOpen = useKeyboardOpen();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in unsupported contexts
      });
    }

    try {
      if (sessionStorage.getItem("manzo_pwa_dismissed") === "1") {
        queueMicrotask(() => setDismissed(true));
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // Detect iOS Safari non-standalone mode for Add to Home Screen tip
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true);

    if (isIos && !isStandalone) {
      queueMicrotask(() => setShowIosHint(true));
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setDeferredPrompt(null);
    setShowIosHint(false);
    try {
      sessionStorage.setItem("manzo_pwa_dismissed", "1");
    } catch {
      // Ignore storage errors
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  if (
    dismissed ||
    keyboardOpen ||
    HIDE_ON_PATHS.some((p) => pathname.startsWith(p)) ||
    (!deferredPrompt && !showIosHint)
  ) {
    return null;
  }

  return (
    <div
      data-pwa-prompt
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 right-3 z-40 mx-auto max-w-md md:bottom-5 md:left-auto md:right-5"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-manzo-navy p-3.5 text-white shadow-overlay">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-manzo-gold">Fly Manzo App</p>
          {deferredPrompt ? (
            <p className="mt-0.5 text-xs text-slate-200">
              Install for faster flight search and offline airport access.
            </p>
          ) : (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-200">
              Tap <Share className="inline h-3.5 w-3.5 text-manzo-amber" /> then{" "}
              <strong>Add to Home Screen</strong>
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstall}
              className="pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-manzo-blue px-3 py-2 text-xs font-semibold text-white transition hover:bg-manzo-blue-dark"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install prompt"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
