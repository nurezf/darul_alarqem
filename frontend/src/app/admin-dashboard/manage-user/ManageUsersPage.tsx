"use client";

import React, { useState, useEffect } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";

import { useRouter } from "next/navigation";
import API_BASE from "../../../lib/api";

import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
} from "@/components/ui/dialog";

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

import { FaCheck, FaTimes, FaEdit, FaTrash, FaMoneyBill } from "react-icons/fa";

// ----------------------
// TYPES
// ----------------------
interface PaymentData {
  status: string;
  document: string;
  amount: number;
  accountNumber: string;
  category: string;
  uploadedAt: string;
}

interface ProgressItem {
  _id: string;
  courseId: string;
  videoIndex: number;
  watchedSeconds: number;
  durationSeconds: number;
  completed: boolean;
  lastSeenAt: string;
}

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  type: "hifth" | "nazra" | "tajweed" | "kitab";
  status: "approved" | "pending" | "rejected";
  filepath?: string;
  payment?: PaymentData;
  progress: ProgressItem[];
}

const ManageUsersPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [filterType, setFilterType] = useState("all");

  const [selectedProgress, setSelectedProgress] = useState<Student | null>(
    null
  );
  const [selectedPayment, setSelectedPayment] = useState<Student | null>(null);

  const router = useRouter();

  // ---------------------- LOAD STUDENTS ----------------------
  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("admin-token");
      if (!token) {
        router.push("/admin-login");
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/student`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStudents(await res.json());
      } catch {
        toast.error("Failed to load students");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [router]);

  // ---------------------- UPDATE STATUS ----------------------
  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    try {
      const token = localStorage.getItem("admin-token");

      await fetch(`${API_BASE}/api/student/${id}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      setStudents((prev) =>
        prev.map((s) => (s._id === id ? { ...s, status } : s))
      );

      toast.success("Status updated successfully");
    } catch {
      toast.error("Failed to update status");
    }
  };

  // ---------------------- DELETE ----------------------
  const deleteStudent = async (id: string) => {
    if (!confirm("Delete student?")) return;

    try {
      const token = localStorage.getItem("admin-token");

      await fetch(`${API_BASE}/api/student/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      setStudents((prev) => prev.filter((s) => s._id !== id));
    } catch {
      toast.error("Failed to delete");
    }
  };

  // ---------------------- COLUMNS ----------------------
  const columns: ColumnDef<Student>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "type", header: "Course" },

    // NEW: Status Column
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge
            className={
              status === "approved"
                ? "bg-green-600 text-white"
                : status === "rejected"
                ? "bg-red-600 text-white"
                : "bg-yellow-600 text-white"
            }
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        );
      },
    },

    {
      id: "payment",
      header: "Payment",
      cell: ({ row }) =>
        row.original.payment ? (
          <Button
            size="sm"
            className="bg-blue-600 text-white"
            onClick={() => setSelectedPayment(row.original)}
          >
            <FaMoneyBill className="mr-1" /> View
          </Button>
        ) : (
          <span className="text-gray-400">No Payment</span>
        ),
    },

    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedProgress(s)}
            >
              Progress
            </Button>

            <Button
              size="sm"
              onClick={() => updateStatus(s._id, "approved")}
              className="bg-green-600 text-white"
            >
              <FaCheck />
            </Button>

            <Button
              size="sm"
              onClick={() => updateStatus(s._id, "rejected")}
              className="bg-yellow-600 text-white"
            >
              <FaTimes />
            </Button>

            <Button
              size="sm"
              className="bg-red-600 text-white"
              onClick={() => deleteStudent(s._id)}
            >
              <FaTrash />
            </Button>
          </div>
        );
      },
    },
  ];

  // ---------------------- FILTER ----------------------
  const filtered =
    filterType === "all"
      ? students
      : students.filter((s) => s.type === filterType);

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  // ---------------------- PAGE RETURN ----------------------
  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex justify-between mb-4">
          <h1 className="text-3xl font-bold">Manage Students</h1>
        </div>

        {/* FILTERS */}
        <div className="bg-white p-4 rounded-xl shadow mb-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Search..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />

          <Select defaultValue="all" onValueChange={setFilterType}>
            <SelectTrigger>Filter by course</SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="hifth">Hifth</SelectItem>
              <SelectItem value="nazra">Nazra</SelectItem>
              <SelectItem value="tajweed">Tajweed</SelectItem>
              <SelectItem value="kitab">Kitab</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* TABLE */}
        <div className="bg-white p-4 rounded-xl shadow overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((h) => (
                    <TableHead key={h.id}>
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* PAGINATION */}
        <div className="flex justify-center gap-3 py-6">
          <Button
            variant="outline"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Prev
          </Button>

          <span>
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </span>

          <Button
            variant="outline"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </Button>
        </div>
      </div>

      {/* ---------------------- PAYMENT DIALOG ---------------------- */}
      {selectedPayment && (
        <Dialog open onOpenChange={() => setSelectedPayment(null)}>
          <DialogContent className="max-w-lg p-6">
            <DialogHeader>
              <DialogTitle>Payment Detail</DialogTitle>
            </DialogHeader>

            <div className="space-y-2">
              <div>
                <b>Status:</b> {selectedPayment.payment?.status}
              </div>
              <div>
                <b>Amount:</b> ${selectedPayment.payment?.amount}
              </div>
              <div>
                <b>Account Number:</b> {selectedPayment.payment?.accountNumber}
              </div>
              <div>
                <b>Category:</b> {selectedPayment.payment?.category}
              </div>
              <div>
                <b>Uploaded At:</b>{" "}
                {selectedPayment.payment?.uploadedAt
                  ? new Date(
                      selectedPayment.payment.uploadedAt
                    ).toLocaleString()
                  : "N/A"}
              </div>

              <div>
                <b>Document:</b>
                <img
                  src={selectedPayment.payment?.document}
                  className="w-[60%] h-[60vh] rounded-lg mt-2 border"
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* ---------------------- PROGRESS DIALOG ---------------------- */}
      {selectedProgress && (
        <Dialog open onOpenChange={() => setSelectedProgress(null)}>
          <DialogContent className="max-w-3xl p-6">
            <DialogHeader>
              <DialogTitle>Progress – {selectedProgress.name}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              {selectedProgress.progress.map((item) => {
                const percent = item.durationSeconds
                  ? Math.round(
                      (item.watchedSeconds / item.durationSeconds) * 100
                    )
                  : 0;

                return (
                  <div
                    key={item._id}
                    className="p-4 bg-gray-100 rounded-lg shadow flex justify-between"
                  >
                    <div>
                      <div className="font-bold">
                        Video {item.videoIndex + 1}
                      </div>
                      <div>Progress: {percent}%</div>
                      <div className="text-xs">
                        Last Seen: {new Date(item.lastSeenAt).toLocaleString()}
                      </div>
                    </div>

                    <Badge
                      className={
                        item.completed ? "bg-green-600" : "bg-yellow-600"
                      }
                    >
                      {item.completed ? "Completed" : "In Progress"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ManageUsersPage;
