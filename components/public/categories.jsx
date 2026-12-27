"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { currency, publicApi } from "@/lib/api";
import { PackageOpen } from "lucide-react";
export default function Categories({ compact = false }) {
  const [items, setItems] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    publicApi("/catalog/public/categories")
      .then(setItems)
      .catch((e) => setError(e.message));
  }, []);
  if (error) return <p className="panel text-red-700">{error}</p>;
  if (!items)
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-56 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  if (!items.length)
    return (
      <div className="panel py-12 text-center">
        <PackageOpen className="mx-auto mb-3" />
        <p>No active waste categories yet.</p>
      </div>
    );
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {(compact ? items.slice(0, 6) : items).map((c) => (
        <article
          id={c._id}
          key={c._id}
          className="overflow-hidden rounded-xl border bg-white"
        >
          <img
            src={c.image}
            alt={c.name}
            className="h-44 w-full object-cover"
          />
          <div className="space-y-3 p-5">
            <h3 className="text-xl font-bold">{c.name}</h3>
            <p className="muted text-sm">{c.description}</p>
            <p className="font-bold text-primary">
              {currency(c.pricePerKg)}/kg
            </p>
            {!compact && (
              <details>
                <summary className="cursor-pointer font-semibold">
                  Accepted waste examples
                </summary>
                <p className="mt-2 text-sm">
                  {c.examples?.join(", ") || "Ask our team before booking."}
                </p>
              </details>
            )}
            <Button asChild variant="outline">
              <Link
                href={
                  compact
                    ? "/waste-categories#" + c._id
                    : "/dashboard/request-pickup"
                }
              >
                {compact ? "Learn More" : "Request Pickup"}
              </Link>
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
