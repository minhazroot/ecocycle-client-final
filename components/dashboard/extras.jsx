"use client";
import { useState } from "react";
import { useAuth } from "@/components/auth/provider";
import { api, currency, date } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Heading,
  State,
  useData,
  Pager,
  Badge,
  Action,
  ImageInput,
} from "./common";
import { toast } from "sonner";
export function Profile() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
      name: user.name,
      phone: user.phone,
      image: user.image,
    }),
    [busy, setBusy] = useState(false);
  return (
    <>
      <Heading title="My profile" />
      <form
        className="panel max-w-xl grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await api("/users/me", { method: "PATCH", body: form });
            await refresh();
            toast.success("Profile saved");
          } catch (e) {
            toast.error(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="field">
          Name
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label className="field">
          Email
          <input value={user.email} readOnly />
        </label>
        <label className="field">
          Phone
          <input
            required
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </label>
        <ImageInput
          value={form.image}
          onChange={(v) => setForm({ ...form, image: v })}
          label="Profile image"
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Update profile"}
        </Button>
      </form>
    </>
  );
}
export function Notifications() {
  const r = useData("/notifications");
  return (
    <>
      <Heading title="Notifications">
        <Action
          variant="outline"
          action={() => api("/notifications/read", { method: "PATCH" })}
          onSuccess={r.refresh}
        >
          Mark all read
        </Action>
      </Heading>
      <State {...r}>
        <div className="grid gap-3">
          {r.data?.map((n) => (
            <div
              key={n._id}
              className={
                "panel flex flex-wrap justify-between gap-3 " +
                (!n.read ? "border-green-400" : "")
              }
            >
              <div>
                <p className="font-semibold">{n.message}</p>
                <p className="muted mt-1 text-sm">{date(n.createdAt)}</p>
              </div>
              {!n.read && (
                <Action
                  variant="outline"
                  action={() =>
                    api("/notifications/" + n._id + "/read", {
                      method: "PATCH",
                    })
                  }
                  onSuccess={r.refresh}
                >
                  Mark read
                </Action>
              )}
            </div>
          ))}
          {!r.data?.length && <p className="panel muted">No notifications.</p>}
        </div>
      </State>
    </>
  );
}
export function Payments() {
  const [page, setPage] = useState(1),
    [detail, setDetail] = useState(null);
  const r = useData("/payments?page=" + page);
  return (
    <>
      <Heading
        title="Payment history"
        description="Only gateway-verified payments are marked paid."
      />
      <State {...r}>
        {detail && (
          <div className="panel mb-4 grid gap-2">
            <h2 className="font-bold">Transaction details</h2>
            {[
              ["Request", detail.requestNumber],
              ["Transaction", detail.transactionId],
              ["Amount", currency(detail.amount)],
              ["Method", detail.method],
              ["Status", detail.status],
              ["Date", date(detail.paidAt || detail.createdAt)],
              ["Outcome", detail.outcome || "—"],
            ].map(([k, v]) => (
              <p key={k}>
                <b>{k}:</b> {v}
              </p>
            ))}
            <Button variant="outline" onClick={() => setDetail(null)}>
              Close
            </Button>
          </div>
        )}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Transaction ID</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {r.data?.items.map((x) => (
                <tr key={x._id}>
                  <td>{x.requestNumber}</td>
                  <td>{x.transactionId}</td>
                  <td>{currency(x.amount)}</td>
                  <td>{x.method}</td>
                  <td>{date(x.paidAt || x.createdAt)}</td>
                  <td>
                    <Badge value={x.status} />
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDetail(x)}
                    >
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!r.data?.items.length && (
            <p className="p-5 muted">No payment records yet.</p>
          )}
        </div>
        <Pager data={r.data} page={page} setPage={setPage} />
      </State>
    </>
  );
}
export function Assistant() {
  const [messages, setMessages] = useState([]),
    [input, setInput] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function send(e) {
    e.preventDefault();
    if (!input.trim() || busy) return;
    const next = [...messages, { role: "user", text: input.trim() }];
    setInput("");
    setMessages(next);
    setBusy(true);
    setError("");
    try {
      const { answer } = await api("/chat", {
        method: "POST",
        body: { messages: next.slice(-19) },
      });
      setMessages([...next, { role: "model", text: answer }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title="Recycling assistant"
        description="Ask about accepted materials, recycling and how pickup requests work."
      />
      <div className="panel mx-auto max-w-3xl">
        <div
          className="min-h-72 max-h-[55vh] overflow-y-auto space-y-4"
          aria-live="polite"
        >
          {!messages.length && (
            <div className="space-y-3">
              <p className="muted">How can I help you recycle today?</p>
              {[
                "How do I sort plastic bottles?",
                "How does pickup work?",
                "What materials does EcoCycle accept?",
              ].map((q) => (
                <Button
                  className="mr-2"
                  key={q}
                  variant="outline"
                  onClick={() => setInput(q)}
                >
                  {q}
                </Button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={
                "max-w-[90%] whitespace-pre-wrap rounded-xl p-4 text-sm " +
                (m.role === "user"
                  ? "ml-auto bg-primary text-white"
                  : "bg-muted")
              }
            >
              {m.text}
            </div>
          ))}
          {busy && <p className="muted animate-pulse">Thinking…</p>}
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
        </div>
        <form onSubmit={send} className="mt-4 flex gap-2">
          <input
            placeholder="Ask a recycling question…"
            maxLength={2000}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            required
          />
          <Button type="submit" disabled={busy}>
            Send
          </Button>
        </form>
      </div>
    </>
  );
}
