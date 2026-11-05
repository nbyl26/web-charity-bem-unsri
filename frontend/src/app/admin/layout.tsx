"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  HeartHandshake,
  CheckSquare,
  LogOut,
  Heart,
  ExternalLink,
  Menu,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { api } from "@/lib/api";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userName, setUserName] = useState<string>("Panitia Sosmas");

  useEffect(() => {
    if (isLoginPage) return;
    const token = localStorage.getItem("sosmas_admin_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const cachedUser = localStorage.getItem("sosmas_admin_user");
    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser);
        setUserName(parsed.name || "Panitia Sosmas");
      } catch {}
    }
  }, [isLoginPage, router]);

  const handleLogout = () => {
    localStorage.removeItem("sosmas_admin_token");
    localStorage.removeItem("sosmas_admin_user");
    router.push("/admin/login");
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  const navLinks = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Kelola Kampanye",
      href: "/admin/campaigns",
      icon: HeartHandshake,
    },
    {
      label: "Verifikasi Donasi",
      href: "/admin/donations",
      icon: CheckSquare,
    },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        {/* Brand */}
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sosmas-purple text-sosmas-amber shadow">
            <Heart className="h-5 w-5 fill-sosmas-amber stroke-sosmas-purple-deep" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">
              Admin Sosmas
            </h1>
            <p className="text-[10px] text-slate-400">BEM KM Unsri</p>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4">
          <div className="rounded-2xl bg-purple-50 p-3.5 border border-purple-100">
            <p className="text-[10px] font-bold text-sosmas-purple uppercase tracking-wider">
              Login Sebagai:
            </p>
            <p className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-1">
              {userName}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 px-4 py-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold transition-all ${
                  isActive
                    ? "bg-sosmas-purple text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="border-t border-slate-100 p-4 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <span>Lihat Web Publik</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </Link>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl p-2.5 text-xs font-bold text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Header Bar */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sosmas-purple text-sosmas-amber">
              <Heart className="h-4 w-4 fill-sosmas-amber stroke-sosmas-purple-deep" />
            </div>
            <span className="font-bold text-xs text-slate-900">Admin Sosmas BEM</span>
          </div>

          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="border-b border-slate-200 bg-white p-4 shadow-lg md:hidden space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileNavOpen(false)}
                className="block rounded-xl p-3 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="block w-full text-left rounded-xl p-3 text-xs font-bold text-red-600 hover:bg-red-50"
            >
              Keluar (Logout)
            </button>
          </div>
        )}

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

