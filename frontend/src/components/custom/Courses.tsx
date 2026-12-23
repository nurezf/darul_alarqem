"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import API_BASE from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Course = {
  _id: string;
  title: string;
  description: string;
  schedule: string;
  instructor: string;
  price: number;
  duration: string;
  image: string;
  category: string;
};

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/courses/catalog`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load courses");
        setCourses(await response.json());
      })
      .catch((error) => toast.error("Could not load courses", { description: error.message }))
      .finally(() => setLoading(false));
  }, []);

  return <section id="courses" className="relative space-y-8 bg-gradient-to-b from-gray-50 to-gray-100 px-4 py-16 text-gray-900 transition-colors dark:from-gray-900 dark:to-gray-800 dark:text-white">
    <h2 className="text-center text-3xl font-extrabold md:text-4xl">የእኛ <span className="text-yellow-500 dark:text-yellow-400">ኮርሶች</span></h2>
    {loading ? <p className="text-center text-muted-foreground">ኮርሶች በመጫን ላይ...</p> :
      courses.length ? <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => <Card key={course._id} className="overflow-hidden">
          {course.image && <img src={course.image} alt="" className="aspect-video w-full object-cover" />}
          <CardHeader><CardTitle>{course.title}</CardTitle><CardDescription>{course.instructor} · {course.category}</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <p className="line-clamp-3 text-sm text-muted-foreground">{course.description}</p>
            <p className="text-sm">{course.duration} · {course.schedule}</p>
            <p className="font-semibold">ETB {course.price}</p>
            <Button asChild className="w-full bg-yellow-500 font-bold text-white hover:bg-yellow-600">
              <Link href="/student/register">አሁን ይመዝገቡ</Link>
            </Button>
          </CardContent>
        </Card>)}
      </div> : <p className="text-center text-muted-foreground">በአሁኑ ጊዜ ኮርሶች አልተገኙም።</p>}
  </section>;
}
