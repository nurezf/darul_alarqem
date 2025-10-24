"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DataTable } from "@/components/data-table"; // Assuming this is your data table component
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Edit, Eye, Trash2 } from "lucide-react";

// Zod schema for course validation
const courseSchema = z.object({
  title: z.string().min(3, "title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  schedule: z.string().min(1, "Schedule is required"),
  instructor: z.string().min(3, "Instructor name is required"),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  duration: z.string().min(1, "Duration is required"),
  image: z.string().url({ message: "Please enter a valid URL." }),
  category: z.enum(["hith", "nazra", "tajweed", "kitab"], {
    required_error: "You need to select a course category.",
  }),
  // For simplicity, we'll take a comma-separated string for video URLs
  videoUrl: z.string().min(1, "At least one video URL is required"),
});

type CourseFormData = z.infer<typeof courseSchema>;

// Define the Course type, including an ID
type Course = CourseFormData & {
  _id: string;
};

export default function AdminDashboardPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      description: "",
      schedule: "",
      instructor: "",
      price: 0,
      duration: "",
      image: "",
      category: undefined,
      videoUrl: "",
    },
  });

  // Fetch courses from the backend
  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("admin-token");
      // NOTE: Replace with your actual API endpoint for fetching courses
      const response = await fetch("http://localhost:4000/api/courses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch courses");
      }
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      toast.error("Error fetching courses", {
        description: error.message,
      });
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("admin-token");
    if (!token) {
      toast.error("Access Denied", {
        description: "Please log in to access the admin dashboard.",
      });
      router.push("/admin-login"); // Redirect to home page if no token
      return;
    }
    fetchCourses();
  }, [router]);

  const onSubmit = async (data: CourseFormData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("admin-token");
      // Split the videoUrl string into an array
      const courseData = {
        ...data,
        videoUrl: data.videoUrl.split(",").map((url) => url.trim()),
      };

      // NOTE: Replace with your actual API endpoint for creating a course
      const response = await fetch("http://localhost:4000/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Add auth token
        },
        body: JSON.stringify(courseData),
      });

      if (!response.ok) {
        throw new Error("Failed to create course");
      }

      const newCourse = await response.json();
      setCourses((prev) => [...prev, newCourse]); // Add new course to the list
      toast.success("Course created successfully!");
      form.reset();
    } catch (error) {
      toast.error("Failed to create course", {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (courseId: string) => {
    try {
      const token = localStorage.getItem("admin-token");
      // NOTE: Replace with your actual API endpoint for deleting a course
      const response = await fetch(
        `http://localhost:4000/api/courses/${courseId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete course");
      }

      setCourses((prev) => prev.filter((course) => course._id !== courseId));
      toast.success("Course deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete course", {
        description: error.message,
      });
    }
  };

  const columns = [
    { accessorKey: "title", header: "Title" },
    { accessorKey: "instructor", header: "Instructor" },
    { accessorKey: "duration", header: "Duration" },
    { accessorKey: "price", header: "Price" },
    { accessorKey: "category", header: "Category" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const course = row.original as Course;
        console.log(course);
        return (
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                router.push(`admin-dashboard/manage-course/${course._id}`)
              }
            >
              <Eye className="h-4 w-4" />
              <span className="sr-only">Manage Course</span>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    the course.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(course._id)}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      },
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      {/* Create Course Form */}
      <Card>
        <CardHeader>
          <CardTitle>Create New Course</CardTitle>
          <CardDescription>
            Fill out the form below to add a new course.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Hifth Al-Quran" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue="">
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="hith">Hith</SelectItem>
                          <SelectItem value="nazra">Nazra</SelectItem>
                          <SelectItem value="tajweed">Tajweed</SelectItem>
                          <SelectItem value="kitab">Kitab</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="instructor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instructor</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Sheikh John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 12 Weeks" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (in USD)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g., 100"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="schedule"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Schedule</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Mon, Wed, Fri @ 5PM"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2 lg:col-span-3">
                      <FormLabel>Image URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://example.com/image.jpg"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="videoUrl"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2 lg:col-span-3">
                      <FormLabel>Video URLs</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://.../video1.mp4, https://.../video2.mp4"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2 lg:col-span-3">
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Detailed course description..."
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Course"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Courses Table */}
      <Card>
        <CardHeader>
          <CardTitle>Manage Courses</CardTitle>
          <CardDescription>
            Here is a list of all available courses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={courses} filterColumn="title" />
        </CardContent>
      </Card>
    </div>
  );
}
