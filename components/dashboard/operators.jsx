"use client";
import { useState } from "react";
import { api } from "@/lib/api";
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
import Link from "next/link";
export default function Operators() {
  const [page, setPage] = useState(1),
    [search, setSearch] = useState(""),
    [active, setActive] = useState(""),
    [sort, setSort] = useState("newest"),
    [edit, setEdit] = useState(null),
    [details, setDetails] = useState(null),
    [busy, setBusy] = useState(false);
  const r = useData(
    "/users/operators?" + new URLSearchParams({ page, search, active, sort }),
  );
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/users/operators" + (edit.id ? "/" + edit.id : ""), {
        method: edit.id ? "PATCH" : "POST",
        body: edit,
      });
      toast.success("Operator saved");
      setEdit(null);
      r.refresh();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading title="Manage operators">
        <Button
          onClick={() =>
            setEdit({
              name: "",
              email: "",
              phone: "",
              password: "",
              active: true,
            })
          }
        >
          Create operator
        </Button>
      </Heading>
      {edit && (
        <form
          className="panel mb-5 grid gap-4 sm:grid-cols-2"
          onSubmit={submit}
        >
          {[
            ["name", "Full name"],
            ["email", "Email", "email"],
            ["phone", "Phone", "tel"],
            ...(!edit.id
              ? [["password", "Temporary password", "password"]]
              : []),
          ].map(([k, l, t]) => (
            <label key={k} className="field">
              {l}
              <input
                value={edit[k] || ""}
                type={t || "text"}
                minLength={k === "password" ? 8 : undefined}
                readOnly={k === "email" && !!edit.id}
                required
                onChange={(e) => setEdit({ ...edit, [k]: e.target.value })}
              />
            </label>
          ))}
          {edit.id && (
            <>
              <ImageInput
                label="Profile image"
                value={edit.image}
                onChange={(v) => setEdit({ ...edit, image: v })}
              />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={edit.active}
                  onChange={(e) =>
                    setEdit({ ...edit, active: e.target.checked })
                  }
                />
                Active
              </label>
            </>
          )}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save operator"}
            </Button>
            <Button variant="outline" onClick={() => setEdit(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      {details && (
        <div className="panel mb-4">
          <div className="flex justify-between">
            <h2 className="font-bold">
              {details.name} · {details.completed} completed
            </h2>
            <Button variant="outline" onClick={() => setDetails(null)}>
              Close
            </Button>
          </div>
          <p>
            {details.email} · {details.phone}
          </p>
          <div className="mt-3 grid gap-2">
            {details.requests.map((x) => (
              <Link
                className="text-primary"
                key={x._id}
                href={"/admin/requests/" + x._id}
              >
                {x.requestNumber} — {x.status}
              </Link>
            ))}
          </div>
        </div>
      )}
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <input
          placeholder="Search name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          value={active}
          onChange={(e) => {
            setActive(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <State {...r}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {r.data?.items.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>
                    {u.email}
                    <br />
                    {u.phone}
                  </td>
                  <td>
                    <Badge value={u.active ? "Active" : "Inactive"} />
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            setDetails(await api("/users/operators/" + u.id));
                          } catch (e) {
                            toast.error(e.message);
                          }
                        }}
                      >
                        Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEdit(u)}
                      >
                        Edit
                      </Button>
                      <Action
                        variant="destructive"
                        confirmMessage="Remove unused operator or deactivate existing operator?"
                        action={() =>
                          api("/users/operators/" + u.id, { method: "DELETE" })
                        }
                        onSuccess={r.refresh}
                      >
                        Remove
                      </Action>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!r.data?.items.length && <p className="p-6 muted">No operators.</p>}
        </div>
        <Pager data={r.data} page={page} setPage={setPage} />
      </State>
    </>
  );
}
