"use client";
import { useState } from "react";
import { api, currency } from "@/lib/api";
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
const definitions = {
  categories: {
    title: "Waste categories",
    fields: [
      ["name", "Name"],
      ["description", "Description"],
      ["examples", "Accepted waste examples (comma separated)"],
      ["pricePerKg", "Price per kg", "number"],
      ["image", "Category image", "image"],
    ],
  },
  areas: {
    title: "Service areas",
    fields: [
      ["name", "Area name"],
      ["city", "City / district"],
      ["description", "Description"],
    ],
  },
  centers: {
    title: "Recycling centers",
    fields: [
      ["name", "Center name"],
      ["address", "Address"],
      ["description", "Description"],
    ],
  },
};
export default function Catalog({ resource }) {
  const d = definitions[resource],
    base = "/catalog/admin/" + resource,
    [page, setPage] = useState(1),
    [search, setSearch] = useState(""),
    [active, setActive] = useState(""),
    [sort, setSort] = useState("newest"),
    [edit, setEdit] = useState(null),
    [busy, setBusy] = useState(false);
  const r = useData(
    base + "?" + new URLSearchParams({ page, search, active, sort }),
  );
  const empty = () =>
    Object.fromEntries([["active", true], ...d.fields.map(([k]) => [k, ""])]);
  function modify(item) {
    setEdit(
      item ? { ...item, examples: item.examples?.join(", ") || "" } : empty(),
    );
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const data = { ...edit };
      if (resource === "categories") {
        data.examples = String(data.examples)
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);
        data.pricePerKg = Number(data.pricePerKg);
      }
      await api(base + (edit._id ? "/" + edit._id : ""), {
        method: edit._id ? "PATCH" : "POST",
        body: data,
      });
      toast.success("Record saved");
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
      <Heading title={d.title}>
        <Button onClick={() => modify()}>Add new</Button>
      </Heading>
      {edit && (
        <form
          className="panel mb-5 grid gap-4 sm:grid-cols-2"
          onSubmit={submit}
        >
          <h2 className="font-bold sm:col-span-2">
            {edit._id ? "Edit" : "Create"} record
          </h2>
          {d.fields.map(([key, label, type]) =>
            type === "image" ? (
              <ImageInput
                key={key}
                label={label}
                value={edit[key]}
                required
                onChange={(v) => setEdit({ ...edit, [key]: v })}
              />
            ) : (
              <label key={key} className="field">
                {label}
                <input
                  type={type || "text"}
                  min={type === "number" ? 0.01 : undefined}
                  step={type === "number" ? 0.01 : undefined}
                  value={edit[key] ?? ""}
                  required={
                    key !== "examples" &&
                    !(resource === "centers" && key === "description")
                  }
                  onChange={(e) => setEdit({ ...edit, [key]: e.target.value })}
                />
              </label>
            ),
          )}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={edit.active}
              onChange={(e) => setEdit({ ...edit, active: e.target.checked })}
            />
            Active
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
            <Button variant="outline" onClick={() => setEdit(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <input
          placeholder="Search name"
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
                <th>Description</th>
                {resource === "categories" && <th>Rate</th>}
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {r.data?.items.map((x) => (
                <tr key={x._id}>
                  <td className="font-semibold">{x.name}</td>
                  <td className="max-w-xs">{x.description}</td>
                  {resource === "categories" && (
                    <td>{currency(x.pricePerKg)}/kg</td>
                  )}
                  <td>
                    <Badge value={x.active ? "Active" : "Inactive"} />
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => modify(x)}
                      >
                        Edit
                      </Button>
                      <Action
                        variant="destructive"
                        confirmMessage="Delete unused record or deactivate if it is already used?"
                        action={() =>
                          api(base + "/" + x._id, { method: "DELETE" })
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
          {!r.data?.items.length && (
            <p className="p-6 muted">No records found.</p>
          )}
        </div>
        <Pager data={r.data} page={page} setPage={setPage} />
      </State>
    </>
  );
}
