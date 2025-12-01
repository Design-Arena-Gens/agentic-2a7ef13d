import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Gym Scheduler",
  description: "Plan your weekly workouts with a simple, fast scheduler.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  themeColor: "#157f6c",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        <div className="container py-6">{children}</div>
      </body>
    </html>
  );
}

