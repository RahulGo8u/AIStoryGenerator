import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Desi Shorts Studio",
  description: "Local studio for turning story ideas into cinematic AI video prompts.",
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/", label: "Home" },
  { href: "/status", label: "Status" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col md:flex-row">
          <aside className="border-b border-zinc-200 p-4 md:w-56 md:border-b-0 md:border-r dark:border-zinc-800">
            <p className="text-lg font-semibold">Desi Shorts Studio</p>
            <p className="mb-4 text-xs text-zinc-500">Story to prompts, locally.</p>
            <nav className="flex gap-2 md:flex-col">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm hover:bg-zinc-200 dark:hover:bg-zinc-800"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="flex-1 p-4 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
