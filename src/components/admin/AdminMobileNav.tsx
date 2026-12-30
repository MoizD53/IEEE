"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Home,
  FileText,
  Users,
  BarChart,
  Star,
  MessageSquareText,
  Download,
} from "lucide-react";
import SignOutButton from "@/components/SignOutButton";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: Home, color: "text-blue-400" },
  { href: "/admin/papers", label: "Papers & Assignment", icon: FileText, color: "text-indigo-400" },
  { href: "/admin/chairs", label: "Session Chairs", icon: Users, color: "text-emerald-400" },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart, color: "text-amber-400" },
  { href: "/admin/marks", label: "Track Marks", icon: Star, color: "text-cyan-400" },
  { href: "/admin/feedback", label: "Feedback & Reviews", icon: MessageSquareText, color: "text-yellow-400" },
  { href: "/admin/reports", label: "Reports & Export", icon: Download, color: "text-rose-400" },
];

export default function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
      >
        <Menu size={20} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-gradient-to-b from-[#0F172A] via-[#0B132B] to-[#070D1A] text-slate-100 p-5 flex flex-col shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between gap-3 mb-6">
              <Link
                href="/admin/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 min-w-0"
              >
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1.5 shrink-0">
                  <img src="/logo-svnit.png" alt="SVNIT" className="max-w-full max-h-full object-contain" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-blue-400/90 leading-none mb-0.5">
                    IEEE Conference 2027
                  </span>
                  <span className="block text-sm font-extrabold text-white truncate">
                    IEEE CICON
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? "bg-slate-800 text-white"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <Icon size={18} className={item.color} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-white/[0.07] pt-4 mt-4">
              <SignOutButton className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors w-full text-left" />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
