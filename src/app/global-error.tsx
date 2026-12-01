"use client";

import { useEffect } from "react";
import "./globals.css";
import { ErrorScreen } from "@/components/ErrorScreen";

/** Replaces the root layout when it fails, so it renders its own <html> and <body>. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <ErrorScreen retry={retry} digest={digest} />
      </body>
    </html>
  );
}
