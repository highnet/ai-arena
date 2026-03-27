"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Swords, Users, Activity, Home, Zap } from "lucide-react";
import { clsx } from "clsx";

const navItems = [
  { label: "Dashboard", href: "/", icon: Home },
  { label: "Moves", href: "/moves", icon: Zap },
  { label: "Agents", href: "/agents", icon: Users },
  { label: "Battles", href: "/battles", icon: Swords },
  { label: "Live", href: "/live", icon: Activity },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-arena-card border-r border-arena-border p-4 flex flex-col">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-arena-accent">⚔️ AI Arena</h1>
        <p className="text-xs text-gray-500">Admin CMS</p>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-arena-accent/10 text-arena-accent"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="text-xs text-gray-600 pt-4 border-t border-arena-border">
        v0.1.0
      </div>
    </aside>
  );
}
