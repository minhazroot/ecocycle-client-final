"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "./navbar";
import { publicApi } from "@/lib/api";
export default function Footer() {
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    publicApi("/catalog/public/categories")
      .then(setCategories)
      .catch(() => {});
  }, []);
  return (
    <footer className="bg-[#103625] text-white">
      <div className="wrapper grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-6 text-green-100">
            Responsible collection, transparent costs and better recycling for
            homes and businesses.
          </p>
        </div>
        <div>
          <h3 className="font-bold">Explore</h3>
          <div className="mt-4 grid gap-3 text-sm text-green-100">
            {[
              ["Home", "/"],
              ["About Us", "/about"],
              ["Services", "/services"],
              ["Waste categories", "/waste-categories"],
            ].map(([l, u]) => (
              <Link key={u} href={u}>
                {l}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-bold">Waste categories</h3>
          <div className="mt-4 grid gap-3 text-sm text-green-100">
            {categories.slice(0, 5).map((c) => (
              <Link key={c._id} href={"/waste-categories#" + c._id}>
                {c.name}
              </Link>
            ))}
            {!categories.length && (
              <Link href="/waste-categories">View available categories</Link>
            )}
          </div>
        </div>
        <div>
          <h3 className="font-bold">Contact</h3>
          <p className="mt-4 text-sm text-green-100">Dhaka, Bangladesh</p>
          <p className="mt-2 text-sm text-green-100">
            {process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
              "Contact email not configured"}
          </p>
          <p className="text-sm text-green-100">
            {process.env.NEXT_PUBLIC_CONTACT_PHONE || "Phone not configured"}
          </p>
          <div className="mt-4 flex gap-3 text-sm">
            {[
              ["Facebook", process.env.NEXT_PUBLIC_FACEBOOK],
              ["LinkedIn", process.env.NEXT_PUBLIC_LINKEDIN],
            ]
              .filter((x) => x[1])
              .map(([l, u]) => (
                <a key={l} href={u} target="_blank" rel="noreferrer">
                  {l}
                </a>
              ))}
          </div>
        </div>
      </div>
      <div className="wrapper flex flex-wrap justify-between gap-3 border-t border-white/20 py-5 text-sm text-green-100">
        <span>© {new Date().getFullYear()} EcoCycle.</span>
        <div className="flex gap-4">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms and Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
