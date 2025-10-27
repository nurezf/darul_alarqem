"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

// Define the Course type
type Course = {
  _id: string;
  title: string;
  description: string;
  schedule: string;
  instructor: string;
  price: number;
  duration: string;
  image: string;
  category: "hith" | "nazra" | "tajweed" | "kitab";
  videoUrl: string[];
};

type CategoryVideo = {
  category: string;
  videoUrl: string;
  courseTitle: string;
};

// Utility: extract YouTube ID
const getYouTubeVideoId = (url: string): string | null => {
  const youtubeRegex =
    /(?:https?:\/\/)?(?:www\.)?(?:m\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=|embed\/|v\/|)([\w-]{11})(?:\S+)?/i;
  const match = url.match(youtubeRegex);
  return match ? match[1] : null;
};

// YouTube embed component
const YouTubeEmbed = ({ videoId }: { videoId: string }) => (
  <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
    <iframe
      className="absolute top-0 left-0 w-full h-full rounded-md"
      src={`https://www.youtube.com/embed/${videoId}`}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      title="YouTube video player"
    ></iframe>
  </div>
);

const Courses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categoryVideos, setCategoryVideos] = useState<CategoryVideo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("http://localhost:4000/api/courses");
        if (!response.ok) {
          throw new Error("Failed to fetch courses");
        }

        const data: Course[] = await response.json();
        setCourses(data);

        const videosMap = new Map<string, CategoryVideo>();
        const categories = ["hith", "nazra", "tajweed", "kitab"];

        for (const course of data) {
          if (
            categories.includes(course.category) &&
            !videosMap.has(course.category) &&
            course.videoUrl &&
            course.videoUrl.length > 0
          ) {
            videosMap.set(course.category, {
              category: course.category,
              videoUrl: course.videoUrl[0],
              courseTitle: course.title,
            });
          }
        }

        setCategoryVideos(Array.from(videosMap.values()));
      } catch (error: any) {
        toast.error("Error fetching courses", {
          description: error.message,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (isLoading) {
    return (
      <div className="container mx-auto py-10 text-center text-gray-500">
        Loading course samples...
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="container mx-auto py-10 text-center text-gray-500">
        No courses available.
      </div>
    );
  }

  return (
    <section id="courses" className="container mx-auto py-16 px-4">
      <h2 className="text-3xl md:text-4xl font-extrabold text-center text-black mb-12">
        የእኛ <span className="text-yellow-400">ኮርሶች</span>
      </h2>

      {categoryVideos.length === 0 ? (
        <p className="text-gray-500 text-center">
          No course video samples available at the moment.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categoryVideos.map((cv, index) => {
            const videoId = getYouTubeVideoId(cv.videoUrl);
            return (
              <Card key={index} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="capitalize">
                    {cv.category} Course Sample
                  </CardTitle>
                  <CardDescription>{cv.courseTitle}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  {videoId ? (
                    <YouTubeEmbed videoId={videoId} />
                  ) : (
                    <div className="text-sm p-4 bg-muted rounded-md break-all text-gray-700">
                      <p className="font-medium">Video not available</p>
                      <p className="text-xs">
                        (Invalid or unsupported video URL)
                      </p>
                    </div>
                  )}
                </CardContent>
                <div className="p-6 pt-0">
                  <Link href="/register">
                    <Button
                      className="w-full bg-yellow-500 hover:bg-yellow-600"
                      onClick={() => {
                        router.push("student/register");
                      }}
                    >
                      Enroll Now
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Courses;
