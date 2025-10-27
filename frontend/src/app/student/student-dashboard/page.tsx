"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { toast } from "sonner"; // Using Sonner for toast
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { jwtDecode } from "jwt-decode";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter } from "lucide-react";

// Zod schema for enroll form
const enrollSchema = z.object({
  courseId: z.string().min(1, "Select a course to enroll"),
});

type EnrollFormData = z.infer<typeof enrollSchema>;

// Course type
type Course = {
  id: string;
  title: string;
  instructor: string;
  duration: string;
  progress: number;
  status: "enrolled" | "completed" | "in-progress";
};

// Dummy data (replace with API fetch)
const dummyCourses: Course[] = [
  {
    id: "1",
    title: "Introduction to React",
    instructor: "John Doe",
    duration: "8 weeks",
    progress: 75,
    status: "in-progress",
  },
  {
    id: "2",
    title: "Advanced JavaScript",
    instructor: "Jane Smith",
    duration: "6 weeks",
    progress: 100,
    status: "completed",
  },
  {
    id: "3",
    title: "Database Design",
    instructor: "Bob Johnson",
    duration: "10 weeks",
    progress: 20,
    status: "enrolled",
  },
];

export default function DashboardPage() {
  // Move hooks to top level (before any early returns)
  const [courses, setCourses] = useState<Course[]>(dummyCourses);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const form = useForm<EnrollFormData>({
    resolver: zodResolver(enrollSchema),
    defaultValues: { courseId: "" },
  });
  let decoded = "";

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
    decoded = jwtDecode(token);
    console.log(decoded);
    // Optional: Fetch courses from API
    // const fetchCourses = async () => {
    //   const res = await fetch("/api/courses", { headers: { Authorization: `Bearer ${token}` } });
    //   const data = await res.json();
    //   setCourses(data);
    // };
    // if (token) fetchCourses();
  }, []);

  const onEnroll = async (data: EnrollFormData) => {
    try {
      // Replace with API call: await fetch("/api/enroll", { method: "POST", headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(data) });
      toast.success(`Enrolled successfully in ${data.courseId}`);
      setCourses((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          title: data.courseId,
          instructor: "New Instructor",
          duration: "4 weeks",
          progress: 0,
          status: "enrolled",
        },
      ]);
      form.reset();
    } catch (error) {
      toast.error("Enrollment failed. Please try again.");
    }
  };

  const columns = [
    {
      accessorKey: "title",
      header: "Course Title",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("title")}</div>
      ),
    },
    {
      accessorKey: "instructor",
      header: "Instructor",
    },
    {
      accessorKey: "duration",
      header: "Duration",
    },
    {
      accessorKey: "progress",
      header: "Progress",
      cell: ({ row }) => (
        <div className="w-24 space-y-1">
          <Progress value={row.getValue("progress")} className="w-full" />
          <p className="text-xs text-muted-foreground">
            {row.getValue("progress")}%
          </p>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status");
        return (
          <Badge
            variant={
              status === "completed"
                ? "default"
                : status === "in-progress"
                ? "secondary"
                : "outline"
            }
          >
            {status}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const course = row.original;
        return (
          <Button
            variant="outline"
            size="sm"
            // Slow scroll to course section
          >
            View Details
          </Button>
        );
      },
    },
  ];

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold">Access Denied</h2>
            <p className="mt-2">Please log in to view your dashboard.</p>
            <Button asChild className="mt-4">
              <Link href="/login">Go to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
        <h1 className="text-3xl font-bold tracking-tight">My Courses</h1>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      {/* Enroll Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Enroll in a New Course</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onEnroll)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="courseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a course" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cs101">
                            CS101 - Web Development
                          </SelectItem>
                          <SelectItem value="math202">
                            MATH202 - Calculus
                          </SelectItem>
                          <SelectItem value="eng301">
                            ENG301 - Literature
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="md:col-span-2" />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                Enroll Now
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Courses Table */}
      <Card>
        <CardHeader>
          <CardTitle>Enrolled Courses ({courses.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Optional: Add AOS for animation */}
          <DataTable columns={columns} data={courses} />
        </CardContent>
      </Card>
    </div>
  );
}
