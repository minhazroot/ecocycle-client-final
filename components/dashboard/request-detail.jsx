"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/provider";
import { api, currency, date } from "@/lib/api";
import { Heading, State, useData, Badge, Action, ImageInput } from "./common";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
const pre = ["REQUESTED", "APPROVED", "SCHEDULED"];
export default function RequestDetail({ id }) {
  const { user } = useAuth();
  const r = useData("/requests/" + id);
  return (
    <State {...r}>
      {r.data && (
        <Detail
          key={id + ":" + r.data.updatedAt}
          doc={r.data}
          role={user.role}
          refresh={r.refresh}
        />
      )}
    </State>
  );
}
function Detail({ doc: x, role, refresh }) {
  const endpoint = "/requests/" + x._id;
  const [busy, setBusy] = useState(false),
    [operatorId, setOperatorId] = useState(x.operatorId || ""),
    [operators, setOperators] = useState([]),
    [centers, setCenters] = useState([]),
    [reason, setReason] = useState(""),
    [schedule, setSchedule] = useState({
      date: "",
      slot: x.scheduledSlot || "",
    }),
    [actual, setActual] = useState(
      Object.fromEntries(
        x.items.map((i) => [i.categoryId, i.actualWeight ?? ""]),
      ),
    ),
    [notes, setNotes] = useState(""),
    [proof, setProof] = useState("");
  useEffect(() => {
    if (role === "admin" && pre.includes(x.status))
      api("/users/operators?active=true&limit=100")
        .then((r) => setOperators(r.items))
        .catch((e) => toast.error(e.message));
    if (role === "operator" && x.status === "PAID")
      api("/catalog/public/centers", { publicRequest: true })
        .then(setCenters)
        .catch((e) => toast.error(e.message));
  }, [role, x.status]);
  const act = (name, body = {}) =>
    api(endpoint + "/" + name, { method: "POST", body });
  async function submit(e, name, body) {
    e.preventDefault();
    setBusy(true);
    try {
      await act(name, body);
      toast.success("Request updated");
      refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title={x.requestNumber}
        description={"Submitted " + date(x.createdAt)}
      >
        <Badge value={x.status} />
      </Heading>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel space-y-2">
          <h2 className="font-bold">Pickup information</h2>
          <p>
            {x.address}, {x.areaName}, {x.city}
          </p>
          <p>
            Preferred: {date(x.preferredDate)} · {x.preferredSlot}
          </p>
          <p>
            Scheduled: {date(x.scheduledDate)} · {x.scheduledSlot || "—"}
          </p>
          <p>
            Customer: {x.customerName} · {x.customerPhone}
          </p>
          <p>
            Operator: {x.operatorName || "Not assigned"} {x.operatorPhone}
          </p>
          {x.instructions && <p>Instructions: {x.instructions}</p>}
          {x.rejectionReason && (
            <p className="text-red-700">Rejection: {x.rejectionReason}</p>
          )}
        </div>
        <div className="panel space-y-2">
          <h2 className="font-bold">Collection fee</h2>
          <p>Estimated: {currency(x.estimatedFee)}</p>
          <p className="text-2xl font-bold">
            Final:{" "}
            {x.finalFee === undefined ? "Not calculated" : currency(x.finalFee)}
          </p>
          <Badge value={x.paymentStatus} />
          {role === "customer" && x.status === "AWAITING_PAYMENT" && (
            <div className="flex flex-wrap gap-2">
              <Action
                action={() =>
                  api("/payments/" + x._id + "/start", { method: "POST" })
                }
                onSuccess={(r) => window.location.assign(r.url)}
              >
                Pay now
              </Action>
              {x.paymentStatus === "PENDING" && (
                <Action
                  variant="outline"
                  action={() =>
                    api("/payments/" + x._id + "/verify", { method: "POST" })
                  }
                  onSuccess={refresh}
                >
                  Verify / retry payment
                </Action>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="mt-5 table-wrap">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Saved rate</th>
              <th>Estimated kg</th>
              <th>Actual kg</th>
              <th>Recycled kg</th>
              <th>Non-recycled kg</th>
              <th>Processing / center</th>
            </tr>
          </thead>
          <tbody>
            {x.items.map((i) => (
              <tr key={i.categoryId}>
                <td>
                  {i.name}
                  {i.image && (
                    <a href={i.image} target="_blank" rel="noreferrer">
                      <img
                        alt="Waste"
                        className="mt-2 size-12 object-cover rounded"
                        src={i.image}
                      />
                    </a>
                  )}
                </td>
                <td>{currency(i.unitPrice)}</td>
                <td>{i.estimatedWeight}</td>
                <td>{i.actualWeight ?? "—"}</td>
                <td>{i.recyclableWeight ?? "—"}</td>
                <td>{i.nonRecyclableWeight ?? "—"}</td>
                <td>
                  <Badge value={i.processingStatus} />
                  <p>{i.centerName}</p>
                  <p className="text-xs muted">{i.processingNotes}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(x.collectionNotes || x.proofImage) && (
        <div className="panel mt-5">
          <h2 className="font-bold">Collection notes & proof</h2>
          <p>{x.collectionNotes}</p>
          {x.proofImage && (
            <img
              src={x.proofImage}
              alt="Collection proof"
              className="mt-3 max-h-60 rounded"
            />
          )}
        </div>
      )}
      {role === "admin" && pre.includes(x.status) && (
        <div className="panel mt-5 grid gap-4">
          <h2 className="font-bold">Review and assign</h2>
          <form
            onSubmit={(e) => submit(e, "approve", { operatorId })}
            className="flex flex-wrap gap-3"
          >
            <select
              className="max-w-xs"
              required
              value={operatorId}
              onChange={(e) => setOperatorId(e.target.value)}
            >
              <option value="">Select active operator</option>
              {operators.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
            <Button type="submit" disabled={busy}>
              {x.operatorId ? "Reassign operator" : "Approve & assign"}
            </Button>
          </form>
          <form
            onSubmit={(e) => submit(e, "reject", { reason })}
            className="flex flex-wrap gap-3"
          >
            <input
              className="max-w-xs"
              required
              placeholder="Rejection reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <Button type="submit" variant="destructive" disabled={busy}>
              Reject
            </Button>
          </form>
        </div>
      )}
      {["admin", "customer"].includes(role) && pre.includes(x.status) && (
        <div className="mt-4">
          <Action
            variant="destructive"
            confirmMessage="Cancel this collection request?"
            action={() => act("cancel")}
            onSuccess={refresh}
          >
            Cancel request
          </Action>
        </div>
      )}
      {role === "operator" && ["APPROVED", "SCHEDULED"].includes(x.status) && (
        <form
          className="panel mt-5 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => submit(e, "schedule", schedule)}
        >
          <h2 className="font-bold sm:col-span-2">Confirm pickup schedule</h2>
          <label className="field">
            Date
            <input
              required
              type="date"
              value={schedule.date}
              onChange={(e) =>
                setSchedule({ ...schedule, date: e.target.value })
              }
            />
          </label>
          <label className="field">
            Time slot
            <select
              required
              value={schedule.slot}
              onChange={(e) =>
                setSchedule({ ...schedule, slot: e.target.value })
              }
            >
              <option value="">Select time</option>
              {["9 AM – 12 PM", "12 PM – 3 PM", "3 PM – 6 PM"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <Button type="submit" disabled={busy}>
            Save schedule
          </Button>
        </form>
      )}
      {role === "operator" && x.status === "SCHEDULED" && (
        <form
          className="panel mt-5 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) =>
            submit(e, "collect", {
              items: x.items.map((i) => ({
                categoryId: i.categoryId,
                actualWeight: actual[i.categoryId],
              })),
              notes,
              proofImage: proof,
            })
          }
        >
          <h2 className="font-bold sm:col-span-2">Record collection</h2>
          {x.items.map((i) => (
            <label key={i.categoryId} className="field">
              {i.name} actual weight (kg)
              <input
                type="number"
                min="0"
                max="100000"
                step=".001"
                required
                value={actual[i.categoryId]}
                onChange={(e) =>
                  setActual({ ...actual, [i.categoryId]: e.target.value })
                }
              />
            </label>
          ))}
          <label className="field">
            Collection notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <ImageInput
            label="Proof image (optional)"
            value={proof}
            onChange={setProof}
          />
          <Button type="submit" disabled={busy}>
            Record collected waste
          </Button>
        </form>
      )}
      {role === "operator" && x.status === "COLLECTED" && (
        <div className="panel mt-5">
          <p className="mb-3">
            Calculated final fee:{" "}
            <b>
              {currency(
                x.items.reduce((n, i) => n + i.actualWeight * i.unitPrice, 0),
              )}
            </b>
          </p>
          <Action action={() => act("finalize")} onSuccess={refresh}>
            Confirm final fee
          </Action>
        </div>
      )}
      {role === "operator" && x.status === "PAID" && (
        <div className="panel mt-5 space-y-5">
          <h2 className="font-bold">Sort and recycle</h2>
          {x.items
            .filter((i) => i.processingStatus !== "PROCESSED")
            .map((i) => (
              <RecycleForm
                key={i.categoryId}
                item={i}
                centers={centers}
                submit={(e, b) => submit(e, "recycle", b)}
                busy={busy}
              />
            ))}
          {x.items.every((i) => i.processingStatus === "PROCESSED") && (
            <Action action={() => act("complete")} onSuccess={refresh}>
              Complete collection
            </Action>
          )}
        </div>
      )}
      <div className="panel mt-5">
        <h2 className="mb-4 font-bold">Collection timeline</h2>
        <ol className="space-y-4 border-l-2 border-green-200 pl-5">
          {x.history.map((h, i) => (
            <li key={i}>
              <Badge value={h.status} />
              <p className="mt-1 text-xs muted">
                {date(h.at)} {h.note}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
function RecycleForm({ item, centers, submit, busy }) {
  const [r, setR] = useState(""),
    [n, setN] = useState(""),
    [centerId, setCenter] = useState(""),
    [notes, setNotes] = useState("");
  return (
    <form
      className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2"
      onSubmit={(e) => {
        if (Math.abs(Number(r) + Number(n) - item.actualWeight) > 0.0001) {
          e.preventDefault();
          toast.error("Weights must equal actual collected weight");
          return;
        }
        submit(e, {
          categoryId: item.categoryId,
          recyclableWeight: r,
          nonRecyclableWeight: n,
          centerId,
          notes,
        });
      }}
    >
      <h3 className="font-bold sm:col-span-2">
        {item.name} · {item.actualWeight} kg collected
      </h3>
      <label className="field">
        Recyclable kg
        <input
          required
          type="number"
          min="0"
          step=".001"
          value={r}
          onChange={(e) => setR(e.target.value)}
        />
      </label>
      <label className="field">
        Non-recyclable kg
        <input
          required
          type="number"
          min="0"
          step=".001"
          value={n}
          onChange={(e) => setN(e.target.value)}
        />
      </label>
      <label className="field">
        Recycling center
        <select value={centerId} onChange={(e) => setCenter(e.target.value)}>
          <option value="">None / optional</option>
          {centers.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Processing notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <Button type="submit" disabled={busy}>
        Save processing record
      </Button>
    </form>
  );
}
