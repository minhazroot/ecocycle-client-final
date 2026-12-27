"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, currency } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Heading, State, useData, ImageInput } from "./common";
import { toast } from "sonner";
export default function Pickup() {
  const cats = useData("/catalog/public/categories", true),
    areas = useData("/catalog/public/areas", true),
    router = useRouter();
  const [step, setStep] = useState(0),
    [selected, setSelected] = useState({}),
    [pickup, setPickup] = useState({
      address: "",
      areaId: "",
      preferredDate: "",
      preferredSlot: "",
      instructions: "",
    }),
    [busy, setBusy] = useState(false);
  const items = Object.values(selected),
    estimate = items.reduce(
      (n, i) => n + Number(i.estimatedWeight || 0) * i.pricePerKg,
      0,
    );
  function toggle(c) {
    setSelected((old) => {
      const next = { ...old };
      if (next[c._id]) delete next[c._id];
      else
        next[c._id] = {
          categoryId: c._id,
          name: c.name,
          pricePerKg: c.pricePerKg,
          estimatedWeight: "",
          description: "",
          image: "",
        };
      return next;
    });
  }
  function change(id, key, value) {
    setSelected((old) => ({ ...old, [id]: { ...old[id], [key]: value } }));
  }
  async function proceed(e) {
    e.preventDefault();
    if (step === 0 && !items.length) {
      toast.error("Select at least one category");
      return;
    }
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    try {
      const doc = await api("/requests", {
        method: "POST",
        body: {
          ...pickup,
          items: items.map(({ name, pricePerKg, ...i }) => i),
        },
      });
      toast.success("Request " + doc.requestNumber + " submitted");
      router.push("/dashboard/requests/" + doc._id);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title="Request waste pickup"
        description="Choose materials, estimate quantities and review your request."
      />
      <div className="mb-5 grid grid-cols-4 gap-2">
        {["Categories", "Quantities", "Pickup details", "Review"].map(
          (t, i) => (
            <div
              key={t}
              className={
                "rounded-lg border p-3 text-center text-xs sm:text-sm " +
                (step === i ? "bg-primary text-white" : "bg-white")
              }
            >
              {i + 1}. {t}
            </div>
          ),
        )}
      </div>
      <form onSubmit={proceed} className="panel grid gap-5">
        <State {...cats}>
          <State {...areas}>
            {step === 0 && (
              <>
                <h2 className="text-xl font-bold">Select waste categories</h2>
                {!cats.data?.length && (
                  <p>No active categories. Contact the collection team.</p>
                )}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cats.data?.map((c) => (
                    <label
                      key={c._id}
                      className="flex cursor-pointer gap-3 rounded-lg border p-4"
                    >
                      <input
                        type="checkbox"
                        checked={!!selected[c._id]}
                        onChange={() => toggle(c)}
                      />
                      <div>
                        <img
                          src={c.image}
                          alt=""
                          className="mb-2 h-24 w-full rounded object-cover"
                        />
                        <p>{c.name}</p>
                        <p className="text-primary">
                          {currency(c.pricePerKg)}/kg
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </>
            )}
            {step === 1 &&
              items.map((i) => (
                <div
                  key={i.categoryId}
                  className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2"
                >
                  <h2 className="font-bold sm:col-span-2">{i.name}</h2>
                  <label className="field">
                    Estimated weight (kg)
                    <input
                      type="number"
                      min=".001"
                      max="100000"
                      step=".001"
                      required
                      value={i.estimatedWeight}
                      onChange={(e) =>
                        change(i.categoryId, "estimatedWeight", e.target.value)
                      }
                    />
                  </label>
                  <label className="field">
                    Description (optional)
                    <textarea
                      value={i.description}
                      onChange={(e) =>
                        change(i.categoryId, "description", e.target.value)
                      }
                    />
                  </label>
                  <ImageInput
                    label="Waste image (optional)"
                    value={i.image}
                    onChange={(v) => change(i.categoryId, "image", v)}
                  />
                </div>
              ))}
            {step === 2 && (
              <>
                <label className="field">
                  Pickup address
                  <textarea
                    required
                    value={pickup.address}
                    onChange={(e) =>
                      setPickup({ ...pickup, address: e.target.value })
                    }
                  />
                </label>
                <label className="field">
                  Service area
                  <select
                    required
                    value={pickup.areaId}
                    onChange={(e) =>
                      setPickup({ ...pickup, areaId: e.target.value })
                    }
                  >
                    <option value="">Select area</option>
                    {areas.data?.map((a) => (
                      <option value={a._id} key={a._id}>
                        {a.name}, {a.city}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="field">
                    Preferred pickup date
                    <input
                      required
                      type="date"
                      min={new Date().toLocaleDateString("en-CA", {
                        timeZone: "Asia/Dhaka",
                      })}
                      value={pickup.preferredDate}
                      onChange={(e) =>
                        setPickup({ ...pickup, preferredDate: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    Preferred time
                    <select
                      required
                      value={pickup.preferredSlot}
                      onChange={(e) =>
                        setPickup({ ...pickup, preferredSlot: e.target.value })
                      }
                    >
                      <option value="">Select time</option>
                      {["9 AM – 12 PM", "12 PM – 3 PM", "3 PM – 6 PM"].map(
                        (t) => (
                          <option key={t}>{t}</option>
                        ),
                      )}
                    </select>
                  </label>
                </div>
                <label className="field">
                  Additional instructions
                  <textarea
                    value={pickup.instructions}
                    onChange={(e) =>
                      setPickup({ ...pickup, instructions: e.target.value })
                    }
                  />
                </label>
              </>
            )}
            {step === 3 && (
              <>
                <h2 className="text-xl font-bold">Review request</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Waste</th>
                        <th>Estimated kg</th>
                        <th>Rate/kg</th>
                        <th>Fee</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((i) => (
                        <tr key={i.categoryId}>
                          <td>{i.name}</td>
                          <td>{i.estimatedWeight}</td>
                          <td>{currency(i.pricePerKg)}</td>
                          <td>{currency(i.estimatedWeight * i.pricePerKg)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xl font-bold">
                  Estimated fee: {currency(estimate)}
                </p>
                <p>
                  {pickup.address} ·{" "}
                  {areas.data?.find((a) => a._id === pickup.areaId)?.name}
                  <br />
                  {pickup.preferredDate} · {pickup.preferredSlot}
                </p>
                <p className="muted text-sm">
                  Actual collection weight determines the final fee.
                </p>
              </>
            )}
            <div className="flex justify-between gap-3">
              {step > 0 ? (
                <Button variant="outline" onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              ) : (
                <span />
              )}
              <Button
                type="submit"
                disabled={busy || cats.loading || areas.loading}
              >
                {busy
                  ? "Submitting…"
                  : step === 3
                    ? "Submit Request"
                    : "Continue"}
              </Button>
            </div>
          </State>
        </State>
      </form>
    </>
  );
}
