"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Recycle, ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/provider";
import { homeFor, rootFor } from "@/lib/api";
export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-xl font-extrabold"
    >
      <span className="grid size-10 place-items-center rounded-xl bg-primary text-white">
        <Recycle size={24} />
      </span>
      Eco<span className="-ml-2 text-primary">Cycle</span>
    </Link>
  );
}
export default function Navbar() {
  const { user, loading, logout } = useAuth(),
    [open, setOpen] = useState(false),
    path = usePathname(),
    router = useRouter();
  const links = [
    ["Home", "/"],
    ["About Us", "/about"],
    ["Services", "/services"],
    ["Categories", "/waste-categories"],
  ];
  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="wrapper flex h-20 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex">
          {links.map(([label, url]) => (
            <Link
              key={url}
              href={url}
              className={
                path === url
                  ? "font-semibold text-primary"
                  : "text-sm hover:text-primary"
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {!loading &&
            (user ? (
              <>
                <Link
                  href={homeFor(user.role)}
                  className="font-semibold text-primary"
                >
                  Dashboard
                </Link>
                <details className="relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border p-2 text-sm">
                    {user.image && (
                      <img
                        className="size-7 rounded-full"
                        src={user.image}
                        alt=""
                      />
                    )}
                    {user.name}
                    <ChevronDown size={14} />
                  </summary>
                  <div className="absolute right-0 mt-2 grid w-44 gap-3 rounded-lg border bg-white p-4 shadow">
                    <Link href={rootFor(user.role) + "/profile"}>Profile</Link>
                    <button
                      className="text-left"
                      onClick={async () => {
                        await logout();
                        router.push("/");
                      }}
                    >
                      Logout
                    </button>
                  </div>
                </details>
              </>
            ) : (
              <>
                <Button asChild variant="ghost">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Register</Link>
                </Button>
              </>
            ))}
        </div>
        <button
          className="md:hidden"
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="wrapper grid gap-4 pb-5 md:hidden">
          {links.map(([l, u]) => (
            <Link onClick={() => setOpen(false)} key={u} href={u}>
              {l}
            </Link>
          ))}
          {user ? (
            <>
              <Link href={homeFor(user.role)}>Dashboard</Link>
              <Link href={rootFor(user.role) + "/profile"}>Profile</Link>
              <button
                className="text-left"
                onClick={async () => {
                  await logout();
                  setOpen(false);
                  router.push("/");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
