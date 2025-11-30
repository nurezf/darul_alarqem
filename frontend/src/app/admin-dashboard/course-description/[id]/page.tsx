"use client";

import React, { useEffect, useState } from "react";
import API_BASE from "../../../lib/api";
import { useParams, useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function EditCoursePage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [course, setCourse] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [descriptionText, setDescriptionText] = useState("");
  const [monthlyPrice, setMonthlyPrice] = useState("");
  const [yearlyPrice, setYearlyPrice] = useState("");
  const [duration, setDuration] = useState("");

  const fetchCourse = async () => {
    try {
      const res = await fetch(
        `${API_BASE}/api/courses/description/${id}`
      );
      if (!res.ok) throw new Error("Failed to fetch course");
      const data = await res.json();
      setCourse(data);
      setTitle(data.title || "");
      setDescriptionText((data.description || []).join("\n"));
      setMonthlyPrice(String(data.monthlyPrice || ""));
      setYearlyPrice(String(data.yearlyPrice || ""));
      setDuration(data.duration || "");
    } catch (err: any) {
      toast.error("Error loading course", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchCourse();
  }, [id]);

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(
        `${API_BASE}/api/courses/description/${id}`,
        {
          method: "PUT",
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
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update");
      }

      toast.success("Course updated");
      router.push("/admin-dashboard/course-description");
    } catch (err: any) {
      toast.error("Error updating course", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this course description?")) return;
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(
        `${API_BASE}/api/courses/description/${id}`,
        {
          method: "DELETE",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Deleted");
      router.push("/admin-dashboard/course-description");
    } catch (err: any) {
      toast.error("Error deleting", { description: err.message });
    }
  };

  if (loading)
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 animate-pulse rounded mb-6" />
          <Card className="rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl shadow-2xl">
            <CardContent className="p-6">
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-10 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header actions */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
            Edit Course Description
          </h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push("/admin-dashboard/course-description")}
            >
              Back
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </div>

        <Card className="rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl shadow-2xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-amber-600 dark:text-amber-400">
              Course details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSave}>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Tajweed Advanced"
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-2">
                <Label>Description (one per line)</Label>
                <Textarea
                  value={descriptionText}
                  onChange={(e) => setDescriptionText(e.target.value)}
                  rows={6}
                  placeholder="• Articulation points\n• Rules of Noon Sakinah..."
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

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                >
                  {saving ? "Saving..." : "Save"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() =>
                    router.push("/admin-dashboard/course-description")
                  }
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Background glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
    </div>
  );
}
