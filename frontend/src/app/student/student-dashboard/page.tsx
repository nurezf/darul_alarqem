"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import * as z from "zod";
import CourseVideos from "@/components/CourseVideos";
import ConferenceLinks from "@/components/ConferenceLinks";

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
import {
  Search,
  Filter,
  PlayCircle,
  Clock,
  DollarSign,
  Calendar,
  FileText,
  Video,
} from "lucide-react";

const enrollSchema = z.object({
  courseId: z.string().min(1, "Select a course"),
});
type EnrollFormData = z.infer<typeof enrollSchema>;

type Course = {
  _id: string;
  title: string;
  instructor: string;
  duration: string;
  price: number;
  schedule: string;
  description: string;
  image: string;
  videoUrl: string[];
};

export default function DashboardPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [courseCategory, setCourseCategory] = useState("");
  const [isApproved, setIsApproved] = useState(false);
  const [userId, setUserId] = useState("");

  const form = useForm<EnrollFormData>({
    resolver: zodResolver(enrollSchema),
    defaultValues: { courseId: "" },
  });

  // Fetch user and determine course category
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setIsAuthenticated(true);
    const decoded: any = jwtDecode(token);
    setUserId(decoded.id);

    const fetchUser = async () => {
      try {
        const res = await axios.get(
          `http://localhost:4000/api/student/${decoded.id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setCourseCategory(res.data.type);
        setIsApproved(res.data.status === "approved");
      } catch (err) {
        console.error("Failed to fetch user", err);
      }
    };
    fetchUser();
  }, []);

  // Fetch courses by category (public endpoint)
  useEffect(() => {
    if (!courseCategory) return;

    const fetchCourses = async () => {
      try {
        const res = await axios.get(
          `http://localhost:4000/api/courses/category/${courseCategory}`
        );
        setCourses(res.data);
      } catch (err: any) {
        console.error("Failed to fetch courses", err);
        toast.error("Could not load courses");
      }
    };

    fetchCourses();
  }, [courseCategory]);

  const onEnroll = async (data: EnrollFormData) => {
    toast.success(`Enrolled in ${data.courseId}`);
    form.reset();
  };

  const getEmbedUrl = (url: string) => {
    const match = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/
    );
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  };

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
    <div className="container mx-auto p-4 space-y-8">
      {!isApproved && (
        <div className="rounded-md bg-yellow-50 border-l-4 border-amber-400 p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <h3 className="font-semibold">Account pending approval</h3>
              <p className="text-sm text-muted-foreground">
                Your account is not yet approved. Videos and course materials
                are restricted until your registration/payment is verified.
              </p>
              <div className="mt-2">
                <a
                  href="/student/student-dashboard/payment"
                  className="inline-block px-3 py-1 rounded bg-amber-600 text-white"
                >
                  Upload Payment / View Status
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
      <ConferenceLinks token={localStorage.getItem("token")} />
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
        <h1 className="text-3xl font-bold">My Courses ({courses.length})</h1>
        <div className="flex gap-2 mt-4 sm:mt-0">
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

      {/* Courses Grid */}
      <div className="">
        {courses.map((course) => (
          <Card key={course._id} className="overflow-hidden flex h-full">
            {/* Image */}
            <div className="aspect-video relative w-[50%] h-[50%] mx-auto mt-4 rounded-md bg-gray-100">
              <img
                src={course.image}
                alt={course.title}
                className="object-cover w-[100%] h-[100%]"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                <PlayCircle className="h-12 w-12 text-white" />
              </div>
            </div>

            <CardHeader className="flex-1">
              <CardTitle className="line-clamp-1 text-lg">
                {course.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {course.instructor}
              </p>

              {/* Meta */}
              <div className="flex flex-wrap gap-3 mt-3 text-sm">
                <div className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  <span className="font-medium">${course.price}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{course.schedule}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col">
              {/* Tabs: Description & Videos */}
              <Tabs defaultValue="description" className="flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger
                    value="description"
                    className="flex items-center gap-1"
                  >
                    <FileText className="h-4 w-4" />
                    Description
                  </TabsTrigger>
                  {isApproved ? (
                    <TabsTrigger
                      value="videos"
                      className="flex items-center gap-1"
                    >
                      <Video className="h-4 w-4" />
                      Videos ({course.videoUrl.length})
                    </TabsTrigger>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground px-2">
                      <Video className="h-4 w-4 opacity-50" />
                      <span>Videos (locked — approval required)</span>
                    </div>
                  )}
                </TabsList>

                <TabsContent value="description" className="flex-1 mt-3">
                  <div className="prose prose-sm max-w-none text-muted-foreground">
                    <p>{course.description}</p>
                  </div>
                </TabsContent>

                {isApproved && (
                  <TabsContent
                    value="videos"
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3  mt-3 space-y-3"
                  >
                    <TabsContent value="videos" className="...">
                      <div className="col-span-full">
                        <CourseVideos
                          videos={course.videoUrl} // better if these are direct MP4/HLS URLs
                          courseId={course._id}
                          userId={userId}
                          token={localStorage.getItem("token")}
                        />
                      </div>
                    </TabsContent>
                  </TabsContent>
                )}
              </Tabs>

              <Button className="mt-4 w-full" asChild>
                <Link href={`/course/${course._id}`}>View Full Course</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {courses.length === 0 && (
        <Card>
          <CardContent className="text-center py-10">
            <p className="text-muted-foreground">
              No courses found in this category.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
