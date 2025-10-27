"use client";

import React, { useEffect, useState } from "react";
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
        `http://localhost:4000/api/courses/description/${id}`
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
        `http://localhost:4000/api/courses/description/${id}`,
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
        `http://localhost:4000/api/courses/description/${id}`,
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

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="container mx-auto py-10">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Edit Course Description</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSave}>
            <div>
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <Label>Description (one per line)</Label>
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

            <div className="flex gap-2">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
              >
                Delete
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  router.push("/admin-dashboard/course-description")
                }
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
