"use client";

import React, { useEffect, useState } from "react";
import API_BASE from "@/lib/api";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  age: number;
  gender: string;
  type: "hifth" | "nazra" | "tajweed" | "kitab";
  status: "approved" | "pending" | "rejected";
}

const editStudentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\d{10,15}$/, "Phone number must be 10–15 digits"),
  address: z.string().min(3, "Address is too short"),
  age: z
    .number()
    .int()
    .min(5, "Age must be at least 5")
    .max(100, "Age cannot exceed 100"),

  gender: z.enum(["male", "female"], { message: "Please select a gender" }),

  type: z.enum(["hifth", "nazra", "tajweed", "kitab"], {
    message: "Please select a program type",
  }),

  status: z.enum(["approved", "pending", "rejected"], {
    message: "Please select a status",
  }),
});

type EditStudentFormData = z.infer<typeof editStudentSchema>;

const EditStudentPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const studentId = params.id as string;

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const form = useForm<EditStudentFormData>({
    resolver: zodResolver(editStudentSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      age: 0,
      gender: undefined,
      type: undefined,
      status: undefined,
    },
  });

  useEffect(() => {
    const fetchStudent = async () => {
      const token = localStorage.getItem("admin-token");
      if (!token) {
        toast.error("Access Denied", {
          description: "Please log in to access this page.",
        });
        router.push("/admin-login");
        return;
      }

      if (!studentId) {
        toast.error("Student ID not found in URL.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE}/api/student/${studentId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch student data");
        }

        const data: Student = await response.json();
        setStudent(data);
        form.reset({
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          age: data.age,
          gender:
            data.gender === "male" || data.gender === "female"
              ? data.gender
              : undefined,
          type: data.type,
          status: data.status,
        });
      } catch (err: any) {
        toast.error("Error fetching student.", {
          description: err.message || "An unexpected error occurred.",
        });
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [studentId, router, form]);

  const onSubmit = async (data: EditStudentFormData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("admin-token");
      const response = await fetch(
        `${API_BASE}/api/student/${studentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update student");
      }

      toast.success("Student updated successfully!");
      router.push("/admin-dashboard/manage-user");
    } catch (err: any) {
      toast.error("Failed to update student.", {
        description: err.message || "An unexpected error occurred.",
      });
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading student data...</div>;
  }

  if (!student) {
    return (
      <div className="p-8 text-center text-red-500">
        Student not found or an error occurred.
      </div>
    );
  }
  // Replace your final return block with this styled version

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Card className="w-full shadow-2xl rounded-3xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
              ተማሪ አስተካክል፦{" "}
              <span className="text-amber-600 dark:text-amber-400">
                {student.name}
              </span>
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              የተማሪውን መረጃ ከታች ያዘምኑ።
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-2">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Grid layout for inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ስም</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="ሙሉ ስም"
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ኢሜይል</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            {...field}
                            placeholder="name@example.com"
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ስልክ</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="+251 ..."
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>አድራሻ</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="ከተማ፣ ክልል..."
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ዕድሜ</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value))
                            }
                            placeholder="ምሳ. 14"
                            className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ጾታ</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500">
                              <SelectValue placeholder="ጾታ ይምረጡ" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="male">ወንድ</SelectItem>
                            <SelectItem value="female">ሴት</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Full width selects */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ፕሮግራም አይነት</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500">
                              <SelectValue placeholder="አይነት ይምረጡ" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="hifth">Hifth</SelectItem>
                            <SelectItem value="nazra">Nazra</SelectItem>
                            <SelectItem value="tajweed">Tajweed</SelectItem>
                            <SelectItem value="kitab">Kitab</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ሁኔታ</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500">
                              <SelectValue placeholder="ሁኔታ ይምረጡ" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="approved">Approved</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    type="submit"
                    className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Updating..." : "Update Student"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => history.back()}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Background glow */}
        <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
      </div>
    </div>
  );
};

export default EditStudentPage;
