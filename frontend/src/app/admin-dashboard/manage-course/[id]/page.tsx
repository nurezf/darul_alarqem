"use client";

import { useEffect, useState } from "react";
import API_BASE from "@/lib/api";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import axios from "axios";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";

// ✅ Zod schema for course validation
const courseSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  schedule: z.string().min(1, "Schedule is required"),
  instructor: z.string().min(3, "Instructor name is required"),
  price: z.number().min(0, "Price must be a positive number"),
  duration: z.string().min(1, "Duration is required"),
  image: z.string().url({ message: "Please enter a valid URL." }),
  category: z.enum(["hith", "nazra", "tajweed", "kitab"]),
  videoUrl: z.string().min(1, "At least one video URL is required"),
});

type CourseFormData = z.infer<typeof courseSchema>;

// Utility function to extract YouTube video ID
const getYouTubeVideoId = (url: string): string | null => {
  const youtubeRegex =
    /(?:https?:\/\/)?(?:www\.)?(?:m\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=|embed\/|v\/|)([\w-]{11})(?:\S+)?/i;
  const match = url.match(youtubeRegex);
  return match ? match[1] : null;
};

// Helper component for responsive YouTube embeds
const YouTubeEmbed = ({ videoId }: { videoId: string }) => (
  <div
    className="relative w-full"
    style={{ paddingBottom: "56.25%" /* 16:9 Aspect Ratio */ }}
  >
    <iframe
      className="absolute top-0 left-0 w-full h-full rounded-md"
      src={`https://www.youtube.com/embed/${videoId}`}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      title="YouTube video player"
    ></iframe>
  </div>
);

export default function ManageCoursePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const params = useParams();
  const courseId = params.id as string;

  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      description: "",
      schedule: "",
      instructor: "",
      price: 1,
      duration: "",
      image: "",
      category: "hith",
      videoUrl: "",
    },
  });

  // ✅ Fetch course data on mount
  useEffect(() => {
    if (!courseId) return;

    const fetchCourse = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem("admin-token");
        if (!token) {
          toast.error("Authentication Error", {
            description: "Please log in again.",
          });
          router.push("/admin-login");
          return;
        }

        const response = await fetch(
          `${API_BASE}/api/courses/${courseId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch course data.");
        }

        const courseData = await response.json();

        // ✅ Populate the form with fetched data
        form.reset({
          ...courseData,
          videoUrl: Array.isArray(courseData.videoUrl)
            ? courseData.videoUrl.join(", ")
            : courseData.videoUrl || "",
        });
      } catch (error: any) {
        toast.error("Error", {
          description: error?.message || "Failed to load course.",
        });
        router.push("/admin-dashboard");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, router, form]);

  // ✅ Handle form submission
  const onSubmit = async (data: CourseFormData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("admin-token");
      if (!token) {
        toast.error("Authentication Error", {
          description: "Please log in again.",
        });
        router.push("/admin-login");
        return;
      }

      const courseData = {
        ...data,
        videoUrl: data.videoUrl.split(",").map((url) => url.trim()),
      };

      const response = await axios.put(
        `${API_BASE}/api/courses/${courseId}`,
        courseData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = response.data;
      toast.success(result?.message || "Course updated successfully!");
      router.push("/admin-dashboard");
    } catch (error: any) {
      console.error("Update Error:", error);
      if (error.response) {
        toast.error("Update Failed", {
          description: error.response.data?.message || "Server error occurred",
        });
      } else if (error.request) {
        toast.error("Network Error", {
          description:
            "Unable to reach the server. Make sure backend is running and CORS is configured.",
        });
      } else {
        toast.error("Error", { description: error.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen text-muted-foreground">
        <span className="animate-pulse">Loading course details...</span>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="flex items-center gap-2 hover:bg-amber-50 dark:hover:bg-amber-500/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ✏️ Edit Form Column */}
          <div className="lg:col-span-2">
            <Card className="shadow-2xl rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  Edit Course
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Update the details for this course.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    {/* Title */}
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Course Title</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="e.g., Tajweed Basics"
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
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              className="resize-y bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                              placeholder="Detailed course description..."
                              {...field}
                            />
                          </FormControl>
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
                              {...field}
                              placeholder="e.g., Sheikh Ahmed"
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
                          <FormLabel>Price</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              placeholder="e.g., 100"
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
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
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

                    {/* Video URLs */}
                    <FormField
                      control={form.control}
                      name="videoUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Video URLs (comma-separated)</FormLabel>
                          <FormControl>
                            <Textarea
                              className="resize-y bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                              placeholder="https://youtube.com/... , https://vimeo.com/..."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                      >
                        {isSubmitting ? "Saving..." : "Save Changes"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={() => router.back()}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* 📺 Video List Column */}
          <div>
            <Card className="shadow-2xl rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-amber-600 dark:text-amber-400">
                  Course Videos
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  List of video URLs for this course.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  {(form.getValues("videoUrl") || "")
                    .split(",")
                    .map((url, index) => {
                      const trimmedUrl = url.trim();
                      const videoId = getYouTubeVideoId(trimmedUrl);

                      return (
                        <li key={index}>
                          {videoId ? (
                            <YouTubeEmbed videoId={videoId} />
                          ) : (
                            <div className="text-sm p-3 bg-gray-100 dark:bg-gray-800 rounded-lg break-all">
                              <p className="font-medium text-red-600 dark:text-red-400">
                                Unsupported Video URL:
                              </p>
                              <a
                                href={trimmedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                {trimmedUrl}
                              </a>
                            </div>
                          )}
                        </li>
                      );
                    })}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
