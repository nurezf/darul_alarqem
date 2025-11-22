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
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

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
  const [students, setStudents] = React.useState<Student[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const router = useRouter();

  React.useEffect(() => {
    const loadStudents = async () => {
      const token = localStorage.getItem("admin-token");
      if (!token) {
        toast.error("መዳረሻ ተከልክሏል", {
          description: "እባክዎ ይግቡ።",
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

        if (!response.ok) throw new Error("Failed to fetch students");

        const data = await response.json();
        setStudents(data);
      } catch (err) {
        toast.error("የተማሪዎችን መረጃ ማግኘት አልተቻለም።", {
          // @ts-ignore
          description: err.message,
        });
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, [router]);

  const handleDeleteStudent = async (studentId: string) => {
    if (window.confirm("ተማሪውን ማጥፋት ትፈልጋለህ?")) {
      try {
        const token = localStorage.getItem("admin-token");
        const response = await fetch(
          `http://localhost:4000/api/student/${studentId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) throw new Error("Failed to delete student");

        setStudents((prev) =>
          prev.filter((student) => student._id !== studentId)
        );

        toast.success("ተማሪ ተሰርዟል።");
      } catch (err) {
        toast.error("መሰረዝ አልተቻለም።", {
          // @ts-ignore
          description: err.message,
        });
      }
    }
  };

  const handleEditStudent = (studentId: string) => {
    router.push(`manage-user/${studentId}`);
  };

  if (loading) return <div className="p-8">ተማሪዎች በመጫን ላይ...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">ተማሪዎችን አስተዳድር</h1>

      <Table className="mt-4">
        <TableHeader>
          <TableRow>
            <TableHead>ስም</TableHead>
            <TableHead>ኢሜይል</TableHead>
            <TableHead>ስልክ</TableHead>
            <TableHead>የኮርስ አይነት</TableHead>
            <TableHead>ሁኔታ</TableHead>
            <TableHead>ፎቶ</TableHead>
            <TableHead className="text-right">ተግባሮች</TableHead>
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

              {/* ---- IMAGE WITH DIALOG ---- */}
              <TableCell>
                {student.filepath ? (
                  <Dialog>
                    <DialogTrigger>
                      <img
                        src={student.filepath}
                        alt="student"
                        className="w-12 h-12 rounded-full object-cover border cursor-pointer hover:opacity-80 transition"
                      />
                    </DialogTrigger>

                    <DialogContent className="max-w-4xl p-4">
                      <img
                        src={student.filepath}
                        alt="student full"
                        className="w-full h-auto rounded-lg"
                      />
                    </DialogContent>
                  </Dialog>
                ) : (
                  <span>ፎቶ የለም</span>
                )}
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
