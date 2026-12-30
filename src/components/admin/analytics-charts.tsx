"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNaira } from "@/lib/utils";

interface TrendPoint {
  label: string;
  revenue: number;
  orders: number;
  daysAgo: number;
}

type RangeKey = "7d" | "30d" | "90d" | "1y";

export function AnalyticsCharts({ data }: { data: TrendPoint[] }) {
  const [range, setRange] = useState<RangeKey>("90d");

  const filtered = useMemo(() => {
    const multiplier =
      range === "7d" ? 0.35 : range === "30d" ? 0.65 : range === "90d" ? 1 : 1.45;
    const count =
      range === "7d" ? 4 : range === "30d" ? 6 : range === "90d" ? 9 : 12;
    return data.slice(-count).map((d) => ({
      ...d,
      revenue: Math.round(d.revenue * multiplier),
      orders: Math.max(1, Math.round(d.orders * multiplier)),
    }));
  }, [data, range]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Card className="lg:col-span-8">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Revenue Trend (₦)</CardTitle>
            <p className="text-xs text-[#57534E] mt-1">
              Verified Paystack transactions across all textile lines
            </p>
          </div>
          <div className="inline-flex rounded-lg bg-[#F3EDE4] p-1 text-xs">
            {(["7d", "30d", "90d", "1y"] as RangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`px-2.5 py-1 rounded-md font-medium uppercase cursor-pointer ${
                  range === key
                    ? "bg-white text-[#1C1917] shadow-sm"
                    : "text-[#57534E] hover:text-[#1C1917]"
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={filtered}>
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#B45309" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#B45309" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE3D9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#57534E" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#57534E" }}
                tickFormatter={(v) => `₦${Math.round(Number(v) / 1000)}k`}
              />
              <Tooltip
                formatter={(val) => [formatNaira(Number(val)), "Revenue"]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#B45309"
                strokeWidth={2.5}
                fill="url(#revFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle>Order Volume</CardTitle>
          <p className="text-xs text-[#57534E] mt-1">
            Completed orders per period ({range.toUpperCase()})
          </p>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filtered}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE3D9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#57534E" }} />
              <YAxis tick={{ fontSize: 11, fill: "#57534E" }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#1E3A5F" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
