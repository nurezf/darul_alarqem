"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

export default function CourseDescriptionPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  // form state for create
  const [title, setTitle] = useState("");
  const [descriptionText, setDescriptionText] = useState("");
  const [monthlyPrice, setMonthlyPrice] = useState("");
  const [yearlyPrice, setYearlyPrice] = useState("");
  const [duration, setDuration] = useState("");

  // Fetch all courses from backend
  const fetchCourses = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/courses/description");
      if (!res.ok) throw new Error("Failed to fetch courses");
      const data = await res.json();
      setCourses(data);
    } catch (err: any) {
      toast.error("Error fetching courses", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const resetCreateForm = () => {
    setTitle("");
    setDescriptionText("");
    setMonthlyPrice("");
    setYearlyPrice("");
    setDuration("");
  };

  const handleCreate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setCreating(true);
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("admin-token") : null;
      const res = await fetch("http://localhost:4000/api/courses/description", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title,
          description: descriptionText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          monthlyPrice: Number(monthlyPrice),
          yearlyPrice: Number(yearlyPrice),
          duration,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create course description");
      }

      toast.success("Course created");
      setOpen(false);
      resetCreateForm();
      fetchCourses();
    } catch (err: any) {
      toast.error("Error creating course", { description: err.message });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="container mx-auto py-10 space-y-10">
      {/* Add Course Form */}

      <div className="flex justify-end">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button>Add Course</Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Add Course Description</SheetTitle>
            </SheetHeader>
            <form className="space-y-4 p-2" onSubmit={handleCreate}>
              <div>
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <Label>Description (one item per line)</Label>
                <Textarea
                  value={descriptionText}
                  onChange={(e) => setDescriptionText(e.target.value)}
                  rows={6}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Monthly Price</Label>
                  <Input
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Yearly Price</Label>
                  <Input
                    value={yearlyPrice}
                    onChange={(e) => setYearlyPrice(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label>Duration</Label>
                <Input
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
              <SheetFooter>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={creating}>
                    {creating ? "Creating..." : "Create"}
                  </Button>
                </div>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Display Courses */}
      <section>
        <h2 className="text-2xl font-semibold mb-5 text-center">
          Available Courses
        </h2>

        {loading ? (
          <p className="text-center text-gray-500">Loading courses...</p>
        ) : courses.length === 0 ? (
          <p className="text-center text-gray-500">No courses found.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course._id} className="shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">
                    {course.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="list-disc ml-5 text-sm text-gray-600">
                    {course.description?.map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t">
                    <p>
                      <strong>Monthly Price:</strong> ${course.monthlyPrice}
                    </p>
                    <p>
                      <strong>Yearly Price:</strong> ${course.yearlyPrice}
                    </p>
                    <p>
                      <strong>Duration:</strong> {course.duration}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="ghost"
                        onClick={() =>
                          router.push(
                            `/admin-dashboard/course-description/${course._id}`
                          )
                        }
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Refresh Button */}
        <div className="flex justify-center mt-6">
          <Button variant="outline" onClick={fetchCourses} className="w-fit">
            Refresh Courses
          </Button>
        </div>
      </section>
    </div>
  );
}
