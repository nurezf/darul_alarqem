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

  // ---- FETCH STUDENTS ----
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

  // ---- ACTIONS ----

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

  const handleEditStudent = (studentId: string) => {
    router.push(`manage-user/${studentId}`);
  };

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

  // ---- TABLE COLUMNS ----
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
        return (
          <Badge
            variant={
              status === "approved"
                ? "default"
                : status === "rejected"
                ? "destructive"
                : "secondary"
            }
          >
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
                className="w-12 h-12 rounded-full cursor-pointer object-cover border"
              />
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-4">
              <img src={row.original.filepath} className="w-full rounded-lg" />
            </DialogContent>
          </Dialog>
        ) : (
          "የለም"
        ),
    },

    // ------ ACTION COLUMN ------
    {
      id: "actions",
      header: () => <div className="text-right">ተግባሮች</div>,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="text-right space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleEditStudent(s._id)}
            >
              Edit
            </Button>

            <Button
              size="sm"
              onClick={() => handleApproveStudent(s._id)}
              className="bg-green-600 text-white"
            >
              Approve
            </Button>

            <Button
              size="sm"
              onClick={() => handleRejectStudent(s._id)}
              className="bg-yellow-600 text-white"
            >
              Reject
            </Button>

            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleDeleteStudent(s._id)}
            >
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

  if (loading) return <div className="p-8">Loading students...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">ተማሪዎችን አስተዳድር</h1>

      {/* FILTERING */}
      <div className="flex items-center gap-4 mb-4">
        <Input
          placeholder="ፈልግ..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="max-w-sm"
        />

        <Select onValueChange={(v) => setFilterType(v)} defaultValue="all">
          <SelectTrigger className="w-[200px]">Filter by Course</SelectTrigger>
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
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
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
              table.getRowModel().rows.map((row) => (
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
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-center py-6"
                >
                  ምንም ውጤት የለም።
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION */}
      <div className="flex items-center justify-center space-x-2 py-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          ያለፈው
        </Button>

        <span className="px-4 font-semibold">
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
  );
};

export default ManageUsersPage;
