import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClaudeX",
  description: "Multi-agent AI collaboration workspace",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="border-b border-[#e8e5f2] bg-white">
          <nav className="mx-auto flex max-w-3xl items-center gap-6 px-8 py-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold text-[#1e1b2e] no-underline"
            >
              <span aria-hidden className="flex">
                <span className="h-3 w-3 rounded-full bg-[#d9774b]" />
                <span className="-ml-1 h-3 w-3 rounded-full bg-[#10a37f]" />
              </span>
              ClaudeX
            </Link>
            <Link href="/tasks" className="text-sm text-[#4a4760]">
              Tasks
            </Link>
            <Link href="/admin" className="text-sm text-[#4a4760]">
              Team admin
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
