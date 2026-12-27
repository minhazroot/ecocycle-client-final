"use client";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Truck,
  Recycle,
  ShieldCheck,
  Leaf,
  Wallet,
  MapPin,
  ClipboardCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import Categories from "@/components/public/categories";
export default function Home() {
  return (
    <>
      <section className="bg-[#eaf3e7]">
        <div className="wrapper grid items-center gap-10 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary">
              <Leaf size={16} /> A cleaner community starts here
            </p>
            <h1 className="max-w-xl text-5xl font-black tracking-tight md:text-6xl">
              Smart waste.
              <br />
              <span className="text-primary">Greener future.</span>
            </h1>
            <p className="max-w-lg text-lg leading-relaxed muted">
              Book reliable waste collection for your household or business,
              track your pickup and help keep valuable materials in circulation.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/dashboard/request-pickup">
                  Request Waste Pickup <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>
          </motion.div>
          <div className="relative overflow-hidden rounded-3xl bg-green-900">
            <img
              src="/images/recycling.jpg"
              alt="Workers sorting recyclable materials at a recycling facility"
              className="h-[350px] w-full object-cover md:h-[460px]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 p-6 text-white">
              <p className="text-lg font-semibold">
                Collect responsibly. Recycle more.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="section wrapper">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="headline">What we collect</h2>
            <p className="muted mt-2">
              Browse active categories and current collection rates.
            </p>
          </div>
          <Link className="font-semibold text-primary" href="/waste-categories">
            All categories →
          </Link>
        </div>
        <Categories compact />
      </section>
      <section className="section bg-white">
        <div className="wrapper">
          <h2 className="headline mb-8">Why choose EcoCycle?</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              [
                CalendarCheck,
                "Convenient pickup",
                "Choose a preferred pickup date and track the confirmed schedule.",
              ],
              [
                ShieldCheck,
                "Transparent service",
                "Review estimated fees and pay the verified final amount.",
              ],
              [
                Recycle,
                "Responsible recycling",
                "See how collected materials are sorted and processed.",
              ],
            ].map(([Icon, t, d]) => (
              <div key={t} className="panel">
                <Icon className="mb-4 size-9 text-primary" />
                <h3 className="text-xl font-bold">{t}</h3>
                <p className="muted mt-2">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section wrapper">
        <h2 className="headline mb-8">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            [ClipboardCheck, "Request pickup"],
            [CalendarCheck, "Admin approves"],
            [Truck, "Waste collected"],
            [Wallet, "Pay collection fee"],
            [Recycle, "Sort and recycle"],
          ].map(([Icon, t], i) => (
            <div key={t} className="panel">
              <span className="text-sm font-bold text-primary">
                Step {i + 1}
              </span>
              <Icon className="my-4 size-8 text-primary" />
              <h3 className="font-bold">{t}</h3>
            </div>
          ))}
        </div>
      </section>
      <section className="section bg-[#154734] text-white">
        <div className="wrapper grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="headline">Waste less. Live better.</h2>
            <p className="mt-4 max-w-xl text-green-100">
              Separate clean recyclables from food waste. Rinse containers, keep
              paper dry and avoid mixing hazardous items with household waste.
            </p>
          </div>
          <div className="grid gap-3">
            {[
              "Reduce unnecessary packaging",
              "Reuse items before disposal",
              "Separate materials for recycling",
            ].map((t) => (
              <div
                key={t}
                className="flex items-center gap-3 rounded-xl bg-white/10 p-5"
              >
                <Leaf />
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section wrapper grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="headline">Service coverage</h2>
          <p className="muted mt-3">
            Choose an active service area when making your pickup request.
            Availability is managed by our collection team.
          </p>
          <Button className="mt-5" asChild>
            <Link href="/services">
              <MapPin /> Explore services
            </Link>
          </Button>
        </div>
        <div className="panel">
          <h3 className="text-xl font-bold">A more circular community</h3>
          <p className="muted mt-3">
            Every properly sorted collection can help divert reusable materials
            from disposal. Track your own collection history instead of relying
            on estimated impact claims.
          </p>
        </div>
      </section>
      <section className="section bg-white">
        <div className="wrapper max-w-3xl">
          <h2 className="headline mb-6">Frequently asked questions</h2>
          {[
            [
              "When do I pay?",
              "After collection, your fee is calculated from actual weight and the saved unit prices.",
            ],
            [
              "Can I cancel my request?",
              "Yes, before collection starts: requested, approved or scheduled.",
            ],
            [
              "How can I track my recycling?",
              "Open your dashboard request details to see processing information after payment.",
            ],
          ].map(([q, a]) => (
            <details key={q} className="border-b py-5">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-3 muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
