"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();
  const isDashboard = pathname === "/dashboard";

  return (
    <nav className="relative z-20 flex justify-between items-center px-6 md:px-8 py-4 glass border-b border-orange-900/20 rounded-none">
      <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
        <span className="text-2xl">🏛️</span>
        <span className="gradient-text font-[Outfit]">NagarSeva</span>
      </Link>
      <div className="flex items-center gap-1">
        <Link
          href="/"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            !isDashboard
              ? "bg-orange-500/15 text-orange-300 border border-orange-500/20"
              : "text-stone-400 hover:text-orange-300 hover:bg-orange-500/5"
          }`}
        >
          Citizen Portal
        </Link>
        <Link
          href="/dashboard"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            isDashboard
              ? "bg-orange-500/15 text-orange-300 border border-orange-500/20"
              : "text-stone-400 hover:text-orange-300 hover:bg-orange-500/5"
          }`}
        >
          Dashboard
        </Link>
      </div>
    </nav>
  );
}
