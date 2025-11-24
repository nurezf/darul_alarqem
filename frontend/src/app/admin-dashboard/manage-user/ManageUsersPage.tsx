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
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FaCheck, FaTimes, FaEdit, FaTrash } from "react-icons/fa";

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
}

const ManageUsersPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const router = useRouter();

  useEffect(() => {
    const loadStudents = async () => {
      const token = localStorage.getItem("admin-token");
      if (!token) {
        toast.error("Access Denied", { description: "Please log in first." });
        router.push("/admin-login");
        return;
      }

      try {
        setLoading(true);
        const res = await fetch("http://localhost:4000/api/student", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setStudents(data);
      } catch (err) {
        toast.error("Failed to load students.");
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, [router]);

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    try {
      const token = localStorage.getItem("admin-token");

      const res = await fetch(
        `http://localhost:4000/api/student/${id}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!res.ok) throw new Error("Failed to update status");

      setStudents((prev) =>
        prev.map((s) => (s._id === id ? { ...s, status } : s))
      );

      toast.success(`Student ${status}!`);
    } catch (err) {
      toast.error("Failed to update status.");
    }
  };

  const handleApproveStudent = (id: string) => updateStatus(id, "approved");
  const handleRejectStudent = (id: string) => updateStatus(id, "rejected");
  const handleEditStudent = (studentId: string) =>
    router.push(`manage-user/${studentId}`);

  const handleDeleteStudent = async (studentId: string) => {
    if (!confirm("Are you sure you want to delete this student?")) return;

    try {
      const token = localStorage.getItem("admin-token");
      await fetch(`http://localhost:4000/api/student/${studentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      setStudents((prev) => prev.filter((s) => s._id !== studentId));
      toast.success("Student deleted!");
    } catch (err) {
      toast.error("Failed to delete student.");
    }
  };

  const columns: ColumnDef<Student>[] = [
    { accessorKey: "name", header: "ስም" },
    { accessorKey: "email", header: "ኢሜይል" },
    { accessorKey: "phone", header: "ስልክ" },
    { accessorKey: "type", header: "የኮርስ አይነት" },
    {
      accessorKey: "status",
      header: "ሁኔታ",
      cell: ({ row }) => {
        const status = row.getValue("status") as Student["status"];
        const styles =
          status === "approved"
            ? "bg-green-600/15 text-green-700 dark:text-green-300"
            : status === "rejected"
            ? "bg-red-600/15 text-red-700 dark:text-red-300"
            : "bg-yellow-600/15 text-yellow-700 dark:text-yellow-300";
        return (
          <Badge className={`capitalize ${styles} border-0 px-3 py-1.5`}>
            {status}
          </Badge>
        );
      },
    },
    {
      id: "photo",
      header: "ፎቶ",
      cell: ({ row }) =>
        row.original.filepath ? (
          <Dialog>
            <DialogTrigger>
              <img
                src={row.original.filepath}
                className="w-10 h-10 rounded-full cursor-pointer object-cover ring-1 ring-gray-200 dark:ring-white/20"
              />
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-4">
              <img
                src={row.original.filepath}
                className="w-full rounded-lg shadow-lg"
              />
            </DialogContent>
          </Dialog>
        ) : (
          <span className="text-gray-400">የለም</span>
        ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">ተግባሮች</div>,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleEditStudent(s._id)}
              className="gap-2"
            >
              <FaEdit className="opacity-70" />
              Edit
            </Button>
            <Button
              size="sm"
              onClick={() => handleApproveStudent(s._id)}
              className="bg-green-600 hover:bg-green-700 text-white gap-2"
            >
              <FaCheck />
              Approve
            </Button>
            <Button
              size="sm"
              onClick={() => handleRejectStudent(s._id)}
              className="bg-yellow-600 hover:bg-yellow-700 text-white gap-2"
            >
              <FaTimes />
              Reject
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleDeleteStudent(s._id)}
              className="gap-2"
            >
              <FaTrash />
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  const filteredData =
    filterType === "all"
      ? students
      : students.filter((s) => s.type === filterType);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    state: { sorting, globalFilter },
  });

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 animate-pulse rounded mb-6" />
          <div className="bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 p-6">
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Page header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/admin-dashboard")}
              className="hidden sm:inline-flex"
            >
              Back
            </Button>

            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
              ተማሪዎችን አስተዳድር
            </h1>
          </div>

          <span className="text-sm text-gray-600 dark:text-gray-400">
            Total: {filteredData.length}
          </span>
        </div>

        {/* Filter bar */}
        <div className="bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
                ፈልግ
              </label>
              <Input
                placeholder="ስም / ኢሜይል / ስልክ..."
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
                ኮርስ አይነት
              </label>
              <Select
                onValueChange={(v) => setFilterType(v)}
                defaultValue="all"
              >
                <SelectTrigger className="w-full bg-white/60 dark:bg-gray-900">
                  Filter by Course
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="hifth">Hifth</SelectItem>
                  <SelectItem value="nazra">Nazra</SelectItem>
                  <SelectItem value="tajweed">Tajweed</SelectItem>
                  <SelectItem value="kitab">Kitab</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <div className="flex gap-2">
                <Badge className="bg-green-600/15 text-green-700 dark:text-green-300 border-0">
                  Approved
                </Badge>
                <Badge className="bg-yellow-600/15 text-yellow-700 dark:text-yellow-300 border-0">
                  Pending
                </Badge>
                <Badge className="bg-red-600/15 text-red-700 dark:text-red-300 border-0">
                  Rejected
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Table card */}
        <div className="bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="min-w-full">
              <TableHeader className="sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b border-gray-200 dark:border-white/10"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="text-xs uppercase tracking-wide text-gray-600 dark:text-gray-300"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row, idx) => (
                    <TableRow
                      key={row.id}
                      className={`${
                        idx % 2 === 0
                          ? "bg-white/60 dark:bg-gray-900/40"
                          : "bg-white/40 dark:bg-gray-900/20"
                      } hover:bg-amber-50/60 dark:hover:bg-amber-500/10 transition-colors`}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-3">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="py-10">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                          ምንም ውጤት የለም
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          ምናልባት ፊልተር እየጠነከረ ነው፤ ወይም መረጃ የለም።
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-3 py-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            ያለፈው
          </Button>
          <span className="px-4 font-semibold text-gray-800 dark:text-gray-200">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            ቀጣይ
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ManageUsersPage;
