"use client";

import React, { useEffect, useState } from "react";
import API_BASE from "../../lib/api";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

interface ApiResponse {
  _id: string;
  total: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<{
    approved: number;
    pending: number;
    rejected: number;
  }>({
    approved: 0,
    pending: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("admin-token");
        const res = await fetch(`${API_BASE}/api/student/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch stats");
        const data: ApiResponse[] = await res.json();

        const mapped = { approved: 0, pending: 0, rejected: 0 };
        data.forEach((item) => {
          if (item._id === "approved") mapped.approved = item.total;
          if (item._id === "pending") mapped.pending = item.total;
          if (item._id === "rejected") mapped.rejected = item.total;
        });

        setStats(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="p-8 text-center">Loading statistics...</div>;
  }

  const barData = {
    labels: ["Approved", "Pending", "Rejected"],
    datasets: [
      {
        label: "Users",
        data: [stats.approved, stats.pending, stats.rejected],
        backgroundColor: [
          "rgba(34,197,94,0.7)", // green
          "rgba(251,191,36,0.7)", // amber
          "rgba(239,68,68,0.7)", // red
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen w-[1000px] bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-6">
      <div className="space-y-10 w-full">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
          Admin Dashboard
        </h1>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          <Card className="bg-white/70 dark:bg-white/10 backdrop-blur-xl shadow-xl rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-green-600">
                Approved Users
              </CardTitle>
              <CardDescription>Students approved</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-extrabold">{stats.approved}</p>
            </CardContent>
          </Card>

          <Card className="bg-white/70 dark:bg-white/10 backdrop-blur-xl shadow-xl rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-amber-600">
                Pending Users
              </CardTitle>
              <CardDescription>Awaiting approval</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-extrabold">{stats.pending}</p>
            </CardContent>
          </Card>

          <Card className="bg-white/70 dark:bg-white/10 backdrop-blur-xl shadow-xl rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-red-600">
                Rejected Users
              </CardTitle>
              <CardDescription>Students rejected</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-extrabold">{stats.rejected}</p>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <Card className="bg-white/70 dark:bg-white/10 backdrop-blur-xl shadow-xl rounded-3xl w-full">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-amber-600">
              User Status Distribution
            </CardTitle>
            <CardDescription>Overview of user approvals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full min-h-[300px]">
              <Bar data={barData} options={{ maintainAspectRatio: false }} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Background Glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
    </div>
  );
}
