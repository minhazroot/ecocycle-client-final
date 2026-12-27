"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  LayoutDashboard,
  ClipboardList,
  Truck,
  MapPin,
  Recycle,
  Users,
  UserCircle,
  CreditCard,
  Menu,
  LogOut,
  MessageCircle,
  PackagePlus,
} from "lucide-react";
import { useAuth } from "@/components/auth/provider";
import { homeFor, rootFor, api } from "@/lib/api";
import { Logo } from "@/components/layout/navbar";
import { Loading } from "./common";
const menus = {
  customer: [
    ["Overview", "", LayoutDashboard],
    ["Request Pickup", "/request-pickup", PackagePlus],
    ["My Requests", "/requests", ClipboardList],
    ["Payments", "/payments", CreditCard],
    ["AI Assistant", "/assistant", MessageCircle],
  ],
  operator: [
    ["Overview", "/dashboard", LayoutDashboard],
    ["Assigned Requests", "/requests", Truck],
    ["Recycling", "/recycling", Recycle],
  ],
  admin: [
    ["Overview", "/dashboard", LayoutDashboard],
    ["Categories", "/categories", Recycle],
    ["Operators", "/operators", Users],
    ["Service Areas", "/areas", MapPin],
    ["Recycling Centers", "/centers", Recycle],
    ["Collection Requests", "/requests", ClipboardList],
    ["Payments", "/payments", CreditCard],
  ],
};
export default function Shell({ role, children }) {
  const { user, loading, error, logout } = useAuth();
  const router = useRouter(),
    path = usePathname();
  const [open, setOpen] = useState(false),
    [count, setCount] = useState(0);
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(error ? "/unauthorized" : "/login");
    else if (user.role !== role) router.replace("/access-denied");
  }, [user, loading, error, role, router]);
  useEffect(() => {
    if (!user || user.role !== role) return;
    const update = () =>
      api("/notifications")
        .then((x) => setCount(x.filter((n) => !n.read).length))
        .catch(() => {});
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, [user, role, path]);
  if (loading || !user || user.role !== role)
    return (
      <main className="wrapper py-20">
        <Loading />
      </main>
    );
  const root = rootFor(role);
  const nav = [
    ...menus[role],
    ["Notifications", "/notifications", Bell],
    ["Profile", "/profile", UserCircle],
  ];
  return (
    <div className="min-h-screen bg-background">
      <aside
        className={
          (open ? "translate-x-0" : "-translate-x-full") +
          " fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-white p-5 transition-transform lg:translate-x-0"
        }
      >
        <Logo />
        <div className="mt-8 text-xs font-bold uppercase tracking-wider muted">
          {role} dashboard
        </div>
        <nav className="mt-4 flex flex-1 flex-col gap-1 overflow-auto">
          {nav.map(([label, url, Icon]) => {
            const href = root + url;
            return (
              <Link
                key={href}
                onClick={() => setOpen(false)}
                href={href}
                className={
                  "flex items-center gap-3 rounded-lg px-3 py-3 text-sm " +
                  (path === href
                    ? "bg-green-100 font-bold text-primary"
                    : "hover:bg-muted")
                }
              >
                <Icon size={18} />
                {label}
                {label === "Notifications" && count > 0 && (
                  <span className="ml-auto rounded-full bg-primary px-2 text-white">
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <Link className="px-3 py-3 text-sm" href="/">
          Back to website
        </Link>
        <button
          className="flex items-center gap-3 px-3 py-3 text-sm text-red-700"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>
      {open && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white px-5">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open sidebar"
              onClick={() => setOpen(!open)}
              className="lg:hidden"
            >
              <Menu />
            </button>
            <span className="font-semibold capitalize">{role} workspace</span>
          </div>
          <div className="flex items-center gap-4">
            <Link aria-label="Notifications" href={root + "/notifications"}>
              <Bell size={20} />
            </Link>
            <Link
              href={root + "/profile"}
              className="flex items-center gap-2 text-sm"
            >
              {user.image ? (
                <img
                  src={user.image}
                  className="size-8 rounded-full object-cover"
                  alt=""
                />
              ) : (
                <UserCircle size={26} />
              )}
              <span className="hidden sm:block">{user.name}</span>
            </Link>
          </div>
        </header>
        <main className="p-4 md:p-7">{children}</main>
      </div>
    </div>
  );
}
