"use client";

import React, { useEffect, useState } from "react";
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

/**
 * Represents a student in the system, based on the Mongoose schema.
 * Password is intentionally omitted as it's not typically edited on a general profile page.
 */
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

// Zod schema for validation when editing a student
const editStudentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\d{10,15}$/, "Phone number must be 10–15 digits"),
  address: z.string().min(3, "Address is too short"),
  age: z.coerce
    .number()
    .int()
    .min(5, "Age must be at least 5")
    .max(100, "Age cannot exceed 100"),
  gender: z.enum(["male", "female"], {
    required_error: "Please select a gender",
  }),
  type: z.enum(["hifth", "nazra", "tajweed", "kitab"], {
    required_error: "Please select a program type",
  }),
  status: z.enum(["approved", "pending", "rejected"], {
    required_error: "Please select a status",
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

  // Effect to fetch student data and populate the form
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
          `http://localhost:4000/api/student/${studentId}`,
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
        // Set form default values with fetched data
        form.reset({
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          age: data.age,
          gender: data.gender,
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

  // Handle form submission for updating student data
  const onSubmit = async (data: EditStudentFormData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("admin-token");
      const response = await fetch(
        `http://localhost:4000/api/student/${studentId}`,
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
      router.push("/admin-dashboard/manage-user"); // Redirect back to the student list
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="max-w-xl w-full shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-center">
            Edit Student: {student.name}
          </CardTitle>
          <CardDescription className="text-center">
            Update the student's information below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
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
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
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
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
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
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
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

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Student"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditStudentPage;
