"use client";

import React, { useEffect, useState } from "react";
import API_BASE from "../../lib/api";
import Link from "next/link";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Define the Course type
type Course = {
  _id: string;
  title: string;
  description: string[];
  monthlyPrice?: number;
  yearlyPrice?: number;
  duration: string;
};

const Pricing = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${API_BASE}/api/courses/description`
        );
        if (!response.ok) {
          throw new Error("ትምህርቶችን ማግኘት አልተሳካም");
        }
        const data: Course[] = await response.json();
        setCourses(data);
      } catch (error: any) {
        toast.error("የክፍያ መረጃን ማግኘት ተሳክቶ አልተቻለም", {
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
      <div className="container mx-auto py-10 text-center text-gray-500 dark:text-gray-400">
        ክፍያው በመጫን ላይ...
      </div>
    );
  }

  return (
    <section
      id="pricing"
      className="relative py-24 px-6 
                 bg-gradient-to-b from-gray-50 to-gray-100 text-gray-900 
                 dark:from-gray-900 dark:to-gray-800 dark:text-white transition-colors duration-500"
    >
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold">
            የትምህርት ክፍያ እና{" "}
            <span className="text-yellow-500 dark:text-yellow-400 drop-shadow-md">
              ፕሮግራሞች
            </span>
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mt-4 max-w-2xl mx-auto">
            በተማሪዎች ፍላጎት የተሰራ የክፍያ አማራጮች እና ፕሮግራሞችን ይመልከቱ።
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {courses.map((course) => (
            <Card
              key={course._id}
              className="flex flex-col bg-white/70 dark:bg-white/10 backdrop-blur-xl 
                         border border-gray-200 dark:border-white/20 shadow-2xl 
                         rounded-3xl hover:scale-105 transition-all duration-300"
            >
              <CardHeader>
                <CardTitle className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                  {course.title}
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  {course.duration}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-grow">
                <p className="text-4xl font-extrabold mb-4 text-gray-900 dark:text-white">
                  ${course.monthlyPrice ?? course.yearlyPrice ?? "-"}
                  <span className="text-lg text-gray-500 dark:text-gray-400">
                    /ወር
                  </span>
                </p>

                <div className="text-sm text-gray-700 dark:text-gray-300 space-y-2">
                  {Array.isArray(course.description) ? (
                    <ul className="list-disc ml-5">
                      {course.description.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{String(course.description)}</p>
                  )}

                  {course.yearlyPrice != null && (
                    <p className="mt-2 font-semibold text-yellow-600 dark:text-yellow-400">
                      አመታዊ፦ ${course.yearlyPrice}
                    </p>
                  )}
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  asChild
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold"
                >
                  <Link href="/register">አሁን ይመዝገቡ</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Background Glow (dark mode only) */}
      <div
        className="absolute inset-0 -z-10 blur-[120px] opacity-30 
                      bg-gradient-to-r from-yellow-400 to-amber-600 hidden dark:block"
      ></div>
    </section>
  );
};

export default Pricing;
