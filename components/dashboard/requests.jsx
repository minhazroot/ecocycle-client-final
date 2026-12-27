"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/provider";
import { currency, date, rootFor } from "@/lib/api";
import { Heading, State, useData, Pager, Badge, statuses } from "./common";
export default function Requests({ recycling = false }) {
  const { user } = useAuth();
  const [page, setPage] = useState(1),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(recycling ? "PAID" : ""),
    [paymentStatus, setPaymentStatus] = useState(""),
    [sort, setSort] = useState("newest");
  const r = useData(
    "/requests?" +
      new URLSearchParams({ page, search, status, paymentStatus, sort }),
  );
  return (
    <>
      <Heading
        title={
          recycling
            ? "Waste recycling"
            : user.role === "admin"
              ? "Collection requests"
              : user.role === "operator"
                ? "My assigned requests"
                : "My collection requests"
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <input
          placeholder="Search request number or customer"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
        >
          <option value="">All request statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => {
            setPage(1);
            setPaymentStatus(e.target.value);
          }}
        >
          <option value="">All payment statuses</option>
          {["UNPAID", "PENDING", "PAID", "FAILED"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setPage(1);
            setSort(e.target.value);
          }}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      <State {...r}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                {user.role !== "customer" && <th>Customer</th>}
                <th>Pickup address / Date</th>
                <th>Categories / Est. kg</th>
                <th>Collection</th>
                <th>Payment</th>
                <th>Fee</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {r.data?.items.map((x) => (
                <tr key={x._id}>
                  <td className="font-semibold whitespace-nowrap">
                    {x.requestNumber}
                  </td>
                  {user.role !== "customer" && <td>{x.customerName}</td>}
                  <td>
                    {x.address}
                    <br />
                    <span className="muted">{date(x.preferredDate)}</span>
                  </td>
                  <td>
                    {x.items.map((i) => i.name).join(", ")} ·{" "}
                    {x.items.reduce((n, i) => n + i.estimatedWeight, 0)} kg
                  </td>
                  <td>
                    <Badge value={x.status} />
                  </td>
                  <td>
                    <Badge value={x.paymentStatus} />
                  </td>
                  <td>{currency(x.finalFee ?? x.estimatedFee)}</td>
                  <td>
                    <Link
                      className="font-semibold text-primary"
                      href={rootFor(user.role) + "/requests/" + x._id}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!r.data?.items.length && (
            <p className="p-6 muted">No requests found.</p>
          )}
        </div>
        <Pager data={r.data} page={page} setPage={setPage} />
      </State>
    </>
  );
}
