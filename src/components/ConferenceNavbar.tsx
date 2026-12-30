"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ShieldCheck } from "lucide-react";
import SignOutButton from "./SignOutButton";

interface ConferenceNavbarProps {
  variant?: "floating" | "portal";
  roleTitle?: string;
  userName?: string;
  mobileMenu?: React.ReactNode;
}

export default function ConferenceNavbar({
  variant = "portal",
  roleTitle = "Administrator",
  userName = "Portal admin",
  mobileMenu,
}: ConferenceNavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Avatar initial from username or fallback 'S'
  const userInitial = userName ? userName.charAt(0).toUpperCase() : "S";

  // =========================================================================
  // FLOATING VARIANT (LOGIN PAGE)
  // Height: ~76-80px, Radius: 20px, Subtle translucent white, Soft shadow
  // =========================================================================
  if (variant === "floating") {
    return (
      <header className="w-full max-w-[1320px] mx-auto px-3 sm:px-4 pt-3 sm:pt-4 md:pt-6 z-30 animate-in fade-in duration-300">
        <nav className="min-h-[64px] sm:min-h-[76px] bg-white rounded-[20px] sm:rounded-[24px] px-3.5 sm:px-6 md:px-8 py-2.5 sm:py-3.5 shadow-[0_8px_32px_rgba(15,23,42,0.08)] border border-slate-200/80 flex items-center justify-between gap-2 sm:gap-4 transition-all ring-1 ring-slate-900/5">
          {/* Institutional Logos Area: [GSCON] | [IEEE Gujarat] | [SVNIT] */}
          <div className="flex items-center gap-2 sm:gap-4 md:gap-6 min-w-0">
            {/* 1. GSCON */}
            <div className="flex items-center shrink-0">
              <Image
                src="/logo-gscon.png"
                alt="GSCON - IEEE Gujarat Section Conference"
                width={90}
                height={45}
                priority
                unoptimized
                className="h-[28px] sm:h-[38px] w-auto object-contain hover:opacity-90 transition-opacity"
              />
            </div>

            {/* Divider 1 */}
            <div className="h-6 sm:h-8 w-px bg-slate-200 opacity-60 shrink-0"></div>

            {/* 2. IEEE Gujarat Section */}
            <div className="flex items-center shrink min-w-0 px-0.5 sm:px-1">
              <Image
                src="/logo-ieee-gujarat.png"
                alt="IEEE Gujarat Section"
                width={158}
                height={43}
                priority
                unoptimized
                className="h-[24px] sm:h-[34px] w-auto max-w-full object-contain hover:opacity-90 transition-opacity"
              />
            </div>

            {/* Divider 2 */}
            <div className="h-8 w-px bg-slate-200 opacity-60 shrink-0 hidden sm:block"></div>

            {/* 3. SVNIT Surat */}
            <div className="flex items-center shrink-0 hidden sm:flex">
              <Image
                src="/logo-svnit.png"
                alt="SVNIT Surat"
                width={50}
                height={46}
                priority
                unoptimized
                className="h-[36px] sm:h-[40px] w-auto object-contain hover:opacity-90 transition-opacity"
              />
            </div>
          </div>

          {/* Center DuoKarma Branding */}
          <a
            href="https://duokarma.in"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:flex items-center gap-3 px-4 py-1.5 rounded-full bg-gradient-to-br from-[#14171D] via-[#101217] to-[#0B0D11] border border-[#D4B06A]/55 shadow-[0_6px_20px_rgba(15,23,42,0.25),0_0_14px_rgba(212,176,106,0.16)] ring-1 ring-[#D4B06A]/20 shrink-0 select-none hover:border-[#E8C988]/85 hover:shadow-[0_8px_24px_rgba(15,23,42,0.32),0_0_20px_rgba(212,176,106,0.3)] hover:-translate-y-[1px] transition-all duration-200 cursor-pointer"
          >
            <Image
              src="/logo-duokarma.png"
              alt="DuoKarma"
              width={36}
              height={36}
              priority
              unoptimized
              className="w-[32px] h-[32px] sm:w-[36px] sm:h-[36px] rounded-[9px] object-contain shrink-0 ring-1 ring-[#D4B06A]/35"
            />
            <span className="font-[family-name:var(--font-brand)] text-[18px] sm:text-[20px] font-bold tracking-[0.08em] bg-gradient-to-r from-[#F5DFAA] via-[#DFB96E] to-[#C89B49] bg-clip-text text-transparent leading-none pr-1.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
              DuoKarma
            </span>
          </a>

          {/* Right-Side Badges */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span className="hidden lg:inline-flex items-center px-5 py-2 rounded-full text-[13px] font-bold bg-gradient-to-br from-[#002855] via-[#004A8F] to-[#00629B] border border-blue-400/30 text-white tracking-widest uppercase shadow-[0_4px_16px_rgba(0,40,85,0.25)] select-none">
              IEEE Conference 2027
            </span>
          </div>
        </nav>
      </header>
    );
  }

  // =========================================================================
  // PORTAL VARIANT (ADMIN & CHAIR DASHBOARDS)
  // =========================================================================
  return (
    <header className="w-full px-3 sm:px-4 md:px-6 pt-3 md:pt-4 pb-2 z-20">
      <nav className="min-h-[64px] sm:h-[74px] bg-white/80 backdrop-blur-xl rounded-[20px] sm:rounded-[24px] px-3 sm:px-5 lg:px-6 py-2 border border-white/60 shadow-[0_8px_32px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,1)] flex items-center justify-between gap-2 sm:gap-4 transition-all ring-1 ring-slate-900/5">
        {/* Left Brand Area */}
        <div className="flex items-center gap-2 sm:gap-3.5 lg:gap-5 min-w-0">
          {mobileMenu && <div className="shrink-0">{mobileMenu}</div>}

          <div className="flex items-center shrink-0">
            <Image
              src="/logo-gscon.png"
              alt="GSCON - IEEE Gujarat Section Conference"
              width={90}
              height={45}
              priority
              unoptimized
              className="h-[26px] sm:h-[34px] lg:h-[38px] w-auto object-contain hover:opacity-90 transition-opacity"
            />
          </div>

          <div className="h-6 sm:h-8 w-px bg-slate-200 opacity-60 shrink-0"></div>

          <div className="flex items-center shrink min-w-0 px-0.5">
            <Image
              src="/logo-ieee-gujarat.png"
              alt="IEEE Gujarat Section"
              width={158}
              height={43}
              priority
              unoptimized
              className="h-[22px] sm:h-[30px] lg:h-[34px] w-auto max-w-full object-contain hover:opacity-90 transition-opacity"
            />
          </div>

          <div className="h-8 w-px bg-slate-200 opacity-60 shrink-0 hidden sm:block"></div>

          <div className="items-center shrink-0 hidden sm:flex">
            <Image
              src="/logo-svnit.png"
              alt="SVNIT Surat"
              width={50}
              height={46}
              priority
              unoptimized
              className="h-[32px] lg:h-[40px] w-auto object-contain hover:opacity-90 transition-opacity"
            />
          </div>
        </div>

        {/* Right User Area */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0" ref={dropdownRef}>
          {roleTitle && (
            <span className="hidden xl:inline-flex items-center px-4 py-1.5 rounded-full text-[12px] font-bold bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700 text-white tracking-wide shadow-md select-none uppercase whitespace-nowrap">
              {roleTitle}
            </span>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 p-1 sm:px-2.5 sm:py-1.5 rounded-2xl hover:bg-slate-50/80 transition-all duration-200 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              aria-expanded={dropdownOpen}
            >
              <div className="w-[42px] h-[42px] rounded-full bg-gradient-to-tr from-[#155EEF] to-[#2563EB] text-white flex items-center justify-center font-bold text-base shadow-[0_2px_8px_rgba(21,94,239,0.25)] hover:shadow-[0_4px_12px_rgba(21,94,239,0.35)] transition-all shrink-0">
                {userInitial}
              </div>

              <div className="hidden lg:flex items-center gap-1.5">
                <span className="text-[15px] font-semibold text-[#0F172A] tracking-tight whitespace-nowrap">
                  {userName}
                </span>
                <ChevronDown
                  size={15}
                  className={`text-slate-400 transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180 text-blue-600" : ""
                  }`}
                />
              </div>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">
                    Signed in as
                  </p>
                  <p className="text-sm font-bold text-slate-800 truncate mt-0.5">
                    {userName}
                  </p>
                  <p className="text-[11px] font-medium text-blue-600 mt-0.5">
                    {roleTitle} &bull; IEEE Conference
                  </p>
                </div>

                <div className="py-1">
                  <div className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-600">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span>IEEE Gujarat Section 2027</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <SignOutButton
                    requireFeedbackCheck={roleTitle === "Session Chair"}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50/80 transition-colors w-full text-left"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
