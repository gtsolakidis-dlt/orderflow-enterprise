import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/core/Sidebar";
import Header from "@/components/core/Header";

export const metadata: Metadata = {
  title: "PPC Energy | Order Orchestration Control Tower",
  description: "Unified order observability and troubleshooting for Energy sector orchestration workflows.",
};

import { ToastProvider } from "@/components/core/ToastProvider";
import { CommandPalette } from "@/components/core/CommandPalette";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&amp;display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;500;600&amp;display=swap"
        />
      </head>
      <body className="antialiased">
        <ToastProvider>
          <Sidebar />
          <Header />
          <main className="ml-[260px] mt-16 min-h-[calc(100vh-64px)]">
            {children}
          </main>
          <CommandPalette />
        </ToastProvider>
      </body>
    </html>
  );
}
