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
              onClick={() => router.push(`manage-course/${course._id}`)}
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
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
            Manage Course
          </h1>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Total: {courses.length}
          </span>
        </div>

        {/* Create Course Form */}
        <Card className="shadow-2xl rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              Create New Course
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              Fill out the form below to add a new course.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Title */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Title</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Hifth Al-Quran"
                            {...field}
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Category */}
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue="">
                          <FormControl>
                            <SelectTrigger className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500">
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

                  {/* Instructor */}
                  <FormField
                    control={form.control}
                    name="instructor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instructor</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Sheikh John Doe"
                            {...field}
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Duration */}
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., 12 Weeks"
                            {...field}
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Price */}
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price (USD)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g., 100"
                            {...field}
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Schedule */}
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
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Image URL */}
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
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Video URLs */}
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
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Description */}
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2 lg:col-span-3">
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Detailed course description..."
                            className="resize-none bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                >
                  {isSubmitting ? "Creating..." : "Create Course"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Courses Table */}
        <Card className="shadow-2xl rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-amber-600 dark:text-amber-400">
              Manage Courses
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              Here is a list of all available courses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <DataTable
                columns={columns}
                data={courses}
                filterColumn="title"
                className="min-w-[800px]"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Background glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
    </div>
  );
}
