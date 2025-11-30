"use client";

import React, { useEffect, useState } from "react";
import API_BASE from "../../../lib/api";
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

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/courses/description`);
      if (!res.ok) throw new Error("Failed to fetch courses");
      const data = await res.json();
      setCourses(data);
    } catch (err: any) {
      toast.error("Error fetching courses", { description: err.message });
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
        typeof window !== "undefined"
          ? localStorage.getItem("admin-token")
          : null;
      const res = await fetch(`${API_BASE}/api/courses/description`, {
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
    <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-6">
      {/* Header + Add course button */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
          Course descriptions
        </h1>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6">
              Add Course
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[420px] sm:w-[480px] bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-l border-gray-200 dark:border-white/20"
          >
            <SheetHeader>
              <SheetTitle className="text-xl font-bold text-amber-600 dark:text-amber-400">
                Add Course Description
              </SheetTitle>
            </SheetHeader>

            <form className="space-y-5 pt-4" onSubmit={handleCreate}>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Tajweed Advanced"
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Description (one item per line)</Label>
                <Textarea
                  value={descriptionText}
                  onChange={(e) => setDescriptionText(e.target.value)}
                  rows={6}
                  placeholder="e.g., • Articulation points\n• Rules of Noon Sakinah..."
                  className="resize-y bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Monthly Price</Label>
                  <Input
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                    placeholder="e.g., 30"
                    className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Yearly Price</Label>
                  <Input
                    value={yearlyPrice}
                    onChange={(e) => setYearlyPrice(e.target.value)}
                    placeholder="e.g., 300"
                    className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Duration</Label>
                <Input
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g., 12 weeks"
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <SheetFooter className="pt-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={creating}
                    className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                  >
                    {creating ? "Creating..." : "Create"}
                  </Button>
                </div>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Available Courses */}
      <section>
        <h2 className="text-xl font-bold text-amber-600 dark:text-amber-400 mb-5">
          Available Courses
        </h2>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card
                key={i}
                className="h-48 bg-white/70 dark:bg-white/10 backdrop-blur-xl border border-gray-200 dark:border-white/20 animate-pulse rounded-2xl"
              >
                <CardContent />
              </Card>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <Card className="bg-white/70 dark:bg-white/10 backdrop-blur-xl border border-gray-200 dark:border-white/20 rounded-2xl">
            <CardContent className="p-8 text-center">
              <p className="text-gray-700 dark:text-gray-300">
                No courses found. Click “Add Course” to create one.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card
                key={course._id}
                className="shadow-2xl rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl transition hover:shadow-amber-200/40 dark:hover:shadow-amber-500/20"
              >
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                    {course.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="list-disc ml-5 text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    {course.description?.map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-gray-200 dark:border-white/10 text-sm text-gray-800 dark:text-gray-200">
                    <p>
                      <span className="font-semibold">Monthly:</span> $
                      {course.monthlyPrice}
                    </p>
                    <p>
                      <span className="font-semibold">Yearly:</span> $
                      {course.yearlyPrice}
                    </p>
                    <p>
                      <span className="font-semibold">Duration:</span>{" "}
                      {course.duration}
                    </p>

                    <div className="mt-4 flex gap-2">
                      <Button
                        variant="ghost"
                        className="hover:bg-amber-50 dark:hover:bg-amber-500/10"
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
        <div className="flex justify-center mt-8">
          <Button
            variant="outline"
            onClick={fetchCourses}
            className="w-fit hover:bg-amber-50 dark:hover:bg-amber-500/10"
          >
            Refresh Courses
          </Button>
        </div>
      </section>

      {/* Background glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
    </div>
  );
}
