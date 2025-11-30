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
      try {
        const res = await fetch(`${API_BASE}/api/courses/description`);
        const data = await res.json();
        setCourses(data);
      } catch {
        toast.error("የክፍያ መረጃ ተሳክቶ አልተገኘም");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (isLoading) {
    return <div className="text-center py-10">በመጫን ላይ...</div>;
  }

  return (
    <section
      id="pricing"
      className="relative py-24 px-6 dark:from-gray-900 dark:to-gray-800"
    >
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold">
            የትምህርት ክፍያ እና <span className="text-yellow-500">ፕሮግራሞች</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {courses.map((course) => (
            <Card
              key={course._id}
              className="flex flex-col bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-3xl hover:scale-105 transition"
            >
              <CardHeader>
                <CardTitle className="text-xl text-yellow-600">
                  {course.title}
                </CardTitle>
                <CardDescription>{course.duration}</CardDescription>
              </CardHeader>

              <CardContent>
                <p className="text-4xl font-extrabold mb-4">
                  ${course.monthlyPrice ?? "-"}
                  <span className="text-lg text-gray-500">/ወር</span>
                </p>

                <ul className="list-disc ml-5 text-gray-700 dark:text-gray-300">
                  {course.description?.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>

                {course.yearlyPrice && (
                  <p className="mt-2 font-semibold text-yellow-600">
                    አመታዊ፦ ${course.yearlyPrice}
                  </p>
                )}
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
    </section>
  );
};

export default Pricing;
