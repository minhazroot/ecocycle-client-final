"use client";
import { useEffect, useState, useCallback } from "react";
import { api, uploadImage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
export function useData(path, publicRequest = false) {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await api(path, { publicRequest }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [path, publicRequest]);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { data, error, loading, refresh };
}
export function Loading() {
  return (
    <div className="grid gap-3" role="status" aria-label="Loading data">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-20 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
export function State({ data, loading, error, children }) {
  if (loading && !data) return <Loading />;
  if (error)
    return (
      <div className="panel text-red-700" role="alert">
        {error}
      </div>
    );
  return children;
}
export function Heading({ title, description, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="headline">{title}</h1>
        {description && <p className="muted mt-2 text-sm">{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function Badge({ value }) {
  const green = ["PAID", "PROCESSED", "COMPLETED", "Active"].includes(value),
    red = ["REJECTED", "CANCELLED", "FAILED", "Inactive"].includes(value);
  return (
    <span
      className={
        "inline-block rounded-full px-2.5 py-1 text-xs font-semibold " +
        (green
          ? "bg-green-100 text-green-800"
          : red
            ? "bg-red-100 text-red-800"
            : "bg-amber-100 text-amber-900")
      }
    >
      {String(value || "—").replaceAll("_", " ")}
    </span>
  );
}
export function Pager({ data, page, setPage }) {
  if (!data) return null;
  const pages = Math.max(1, Math.ceil(data.total / data.limit));
  return (
    <div className="mt-4 flex items-center justify-between gap-2 text-sm">
      <span>
        {data.total} records · Page {page} of {pages}
      </span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
export function ImageInput({
  value,
  onChange,
  label = "Image",
  required = false,
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="field">
      <label>
        {label}
        <input
          type="url"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          placeholder="HTTPS image URL"
        />
      </label>
      <input
        aria-label={"Upload " + label}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          if (f.size > 5 * 1024 * 1024) {
            toast.error("Maximum 5 MB");
            return;
          }
          setBusy(true);
          try {
            onChange(await uploadImage(f));
            toast.success("Image uploaded");
          } catch (err) {
            toast.error(err.message);
          } finally {
            setBusy(false);
          }
        }}
      />
      {busy && <p className="text-xs muted">Uploading…</p>}
      {value && (
        <img
          src={value}
          alt="Selected image"
          className="size-20 rounded-lg object-cover"
        />
      )}
    </div>
  );
}
export function Action({
  children,
  action,
  confirmMessage,
  variant = "default",
  onSuccess,
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant={variant}
      disabled={busy}
      onClick={async () => {
        if (confirmMessage && !window.confirm(confirmMessage)) return;
        setBusy(true);
        try {
          const result = await action();
          toast.success("Saved successfully");
          onSuccess?.(result);
        } catch (e) {
          toast.error(e.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "Working…" : children}
    </Button>
  );
}
export const statuses = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];
