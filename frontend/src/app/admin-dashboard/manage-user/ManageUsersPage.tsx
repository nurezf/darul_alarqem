"use client";
import React from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

/**
 * Represents a student in the system, based on the Mongoose schema.
 */
interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  type: "hifth" | "nazra" | "tajweed" | "kitab";
  status: "approved" | "pending" | "rejected";
}

// --- Component ---

/**
 * Admin page for managing system students.
 * Displays students in a table and allows for actions like editing and deleting.
 */
const ManageUsersPage: React.FC = () => {
  const [students, setStudents] = React.useState<Student[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const router = useRouter();

  React.useEffect(() => {
    const loadStudents = async () => {
      const token = localStorage.getItem("admin-token");
      if (!token) {
        toast.error("Access Denied", {
          description: "Please log in to access this page.",
        });
        router.push("/admin-login");
        return;
      }

      try {
        setLoading(true);
        const response = await fetch("http://localhost:4000/api/student", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch students");
        }

        const data = await response.json();
        setStudents(data);
      } catch (err) {
        toast.error(
          "Failed to fetch students.",
          // @ts-ignore
          { description: err.message }
        );
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, [router]);

  const handleDeleteStudent = async (studentId: string) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        const token = localStorage.getItem("admin-token");
        const response = await fetch(
          `http://localhost:4000/api/student/${studentId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to delete student from server.");
        }

        setStudents((currentStudents) =>
          currentStudents.filter((student) => student._id !== studentId)
        );
        toast.success("Student deleted successfully!");
      } catch (err) {
        toast.error(
          "Failed to delete student.",
          // @ts-ignore
          { description: err.message }
        );
        console.error(err);
      }
    }
  };

  const handleEditStudent = (studentId: string) => {
    // Navigate to the dynamic edit page for the specific student
    router.push(`admin-dashboard/manage-user/${studentId}`);
  };

  if (loading) {
    return <div className="p-8">Loading students...</div>;
  }

  return (
    <div className="p-8">
      {" "}
      {/* Using Tailwind CSS class for padding, common with shadcn */}
      <h1 className="text-2xl font-bold mb-4">Manage Students</h1>
      <Table className="mt-4">
        {" "}
        {/* Added margin-top for spacing */}
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Course Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>{" "}
            {/* Align actions to the right */}
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => (
            <TableRow key={student._id}>
              <TableCell className="font-medium">{student.name}</TableCell>
              <TableCell>{student.email}</TableCell>
              <TableCell>{student.phone}</TableCell>
              <TableCell>{student.type}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    student.status === "approved"
                      ? "default"
                      : student.status === "rejected"
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {student.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditStudent(student._id)}
                  className="mr-2"
                >
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteStudent(student._id)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ManageUsersPage;
