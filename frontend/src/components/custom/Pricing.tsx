"use client";

import React, { useEffect, useState } from "react";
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
          "http://localhost:4000/api/courses/description"
        );
        if (!response.ok) {
          throw new Error("Failed to fetch courses");
        }
        const data: Course[] = await response.json();
        setCourses(data);
      } catch (error: any) {
        toast.error("Error fetching pricing information", {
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
        Loading pricing...
      </div>
    );
  }

  return (
      <section id="pricing" className="container mx-auto py-16 px-4">
        <h2 className="text-3xl md:text-4xl font-extrabold text-center text-black mb-12">
          የትምህርት ክፍያ እና <span className="text-yellow-400">ፕሮግራሞች</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-10">
          {courses.map((course) => (
              <Card
                  key={course._id}
                  className="flex flex-col border-2 hover:border-yellow-400 hover:shadow-2xl transition-colors duration-300"
              >
                <CardHeader>
                  <CardTitle>{course.title}</CardTitle>
                  <CardDescription>{course.duration}</CardDescription>
                </CardHeader>

                <CardContent className="flex-grow">
                  <p className="text-4xl font-bold mb-4">
                    ${course.monthlyPrice ?? course.yearlyPrice ?? "-"}
                    <span className="text-xl text-gray-300">/month</span>
                  </p>

                  <div className="text-sm text-muted-foreground space-y-2">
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
                        <p className="mt-2">Yearly: ${course.yearlyPrice}</p>
                    )}
                  </div>
                </CardContent>

                <CardFooter>
                  <Button asChild className="w-full bg-yellow-500 hover:bg-yellow-600">
                    <Link href="/register">Enroll Now</Link>
                  </Button>
                </CardFooter>
              </Card>
          ))}
        </div>

      </section>
  );
};

export default Pricing;
