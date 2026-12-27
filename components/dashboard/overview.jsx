"use client";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useAuth } from "@/components/auth/provider";
import { currency, date, rootFor } from "@/lib/api";
import { Badge, Heading, State, useData } from "./common";
import { Button } from "@/components/ui/button";
function Plot({ name, data }) {
  return (
    <div className="panel min-w-0">
      <h2 className="mb-4 font-bold">{name}</h2>
      {data?.length ? (
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={10} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Bar dataKey="value" fill="#15803d" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="muted py-16 text-center text-sm">No records yet</p>
      )}
    </div>
  );
}
export default function Overview() {
  const { user } = useAuth();
  const result = useData("/overview");
  const s = result.data?.stats || {},
    c = result.data?.charts || {};
  const role = user.role;
  const cards =
    role === "operator"
      ? [
          ["Assigned requests", s.total],
          ["New assignments", s.approved],
          ["Scheduled pickups", s.scheduled],
          ["Collected requests", s.collectedRequests],
          ["Completed", s.completed],
          ["Waste collected", s.collected + " kg"],
        ]
      : [
          ...(role === "admin"
            ? [
                ["Customers", s.customers],
                ["Operators", s.operators],
              ]
            : []),
          ["Total requests", s.total],
          ["Pending requests", s.pending],
          ["Scheduled pickups", s.scheduled],
          ["Completed collections", s.completed],
          ["Waste collected", s.collected + " kg"],
          ...(role === "admin" ? [["Waste recycled", s.recycled + " kg"]] : []),
          [
            role === "admin" ? "Total revenue" : "Amount paid",
            currency(s.revenue),
          ],
        ];
  return (
    <>
      <Heading
        title={"Welcome, " + user.name}
        description="Collection activity and performance from your records."
      >
        {role === "customer" && (
          <Button asChild>
            <Link href="/dashboard/request-pickup">Request pickup</Link>
          </Button>
        )}
      </Heading>
      <State {...result}>
        {result.data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map(([label, value]) => (
                <div key={label} className="panel">
                  <p className="muted text-sm">{label}</p>
                  <p className="mt-3 text-3xl font-bold">{value ?? 0}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-4 xl:grid-cols-2">
              <Plot name="Request status" data={c.statuses} />
              {role !== "customer" && (
                <>
                  <Plot
                    name="Waste collected by category (kg)"
                    data={c.categories}
                  />
                  <Plot name="Monthly collection requests" data={c.monthly} />
                  <Plot
                    name="Monthly waste collected (kg)"
                    data={c.monthlyWaste}
                  />
                </>
              )}
              {role === "admin" && (
                <>
                  <Plot name="Monthly revenue (BDT)" data={c.revenue} />
                  <Plot
                    name="Waste processing (kg)"
                    data={[
                      { name: "Recycled", value: s.recycled },
                      { name: "Non-recycled", value: s.nonRecycled },
                    ]}
                  />
                  <Plot name="Area-wise collection (kg)" data={c.areas} />
                  <Plot
                    name="Recycling center performance (kg)"
                    data={c.centers}
                  />
                </>
              )}
            </div>
            <div className="mt-6">
              <h2 className="mb-3 text-lg font-bold">
                Recent collection requests
              </h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Request</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Fee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.data.recent.map((x) => (
                      <tr key={x._id}>
                        <td>
                          <Link
                            className="font-semibold text-primary"
                            href={rootFor(role) + "/requests/" + x._id}
                          >
                            {x.requestNumber}
                          </Link>
                        </td>
                        <td>{date(x.createdAt)}</td>
                        <td>
                          <Badge value={x.status} />
                        </td>
                        <td>{currency(x.finalFee ?? x.estimatedFee)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!result.data.recent.length && (
                  <p className="p-5 muted">No requests yet.</p>
                )}
              </div>
            </div>
          </>
        )}
      </State>
    </>
  );
}
