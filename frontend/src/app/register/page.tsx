"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

// ✅ Zod schema for validation
const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().regex(/^\d{10,15}$/, "Phone number must be 10–15 digits"),
  address: z.string().min(3, "Address is too short"),
  gender: z.enum(["male", "female"], { required_error: "Select a gender" }),
  type: z.enum(["hifth", "nazra", "tajweed", "kitab"], {
    required_error: "Select a program type",
  }),
  age: z
    .string()
    .refine((val) => Number(val) > 4 && Number(val) < 100, "Invalid age"),
  status: z.string().default("pending"),
});

type StudentFormData = z.infer<typeof studentSchema>;

export default function CreateStudentForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      address: "",
      gender: "",
      type: "",
      age: "",
      status: "pending",
    },
  });

  const onSubmit = async (data: StudentFormData) => {
    try {
      const res = await fetch("http://localhost:4000/api/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Failed to create student");
      localStorage.setItem("token", result.token);

      const result = await res.json();
      toast.success("Student created successfully", {
        description: result.name,
      });
      router.push("/student-dashboard");
      reset();
    } catch (err: any) {
      toast.error("Error creating student", {
        description: err.message,
      });
    }
  };

  return (
    <Card className="max-w-xl mx-auto py-10 shadow-lg rounded-2xl">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-center">
          Add New Student
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div>
            <Label htmlFor="name">Name</Label>
            <Input {...register("name")} />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email">Email</Label>
            <Input type="email" {...register("email")} />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <Label htmlFor="password">Password</Label>
            <Input type="password" {...register("password")} />
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input {...register("phone")} />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          {/* Address */}
          <div>
            <Label htmlFor="address">Address</Label>
            <Input {...register("address")} />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
            )}
          </div>

          {/* Age */}
          <div>
            <Label htmlFor="age">Age</Label>
            <Input type="number" {...register("age")} />
            {errors.age && (
              <p className="text-sm text-red-500">{errors.age.message}</p>
            )}
          </div>

          {/* Gender */}
          <div>
            <Label>Gender</Label>
            <Select
              onValueChange={(val) => setValue("gender", val)}
              defaultValue=""
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
            {errors.gender && (
              <p className="text-sm text-red-500">{errors.gender.message}</p>
            )}
          </div>

          {/* Type */}
          <div>
            <Label>Program Type</Label>
            <Select
              onValueChange={(val) => setValue("type", val)}
              defaultValue=""
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hifth">Hifth</SelectItem>
                <SelectItem value="nazra">Nazra</SelectItem>
                <SelectItem value="tajweed">Tajweed</SelectItem>
                <SelectItem value="kitab">Kitab</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-red-500">{errors.type.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "registering..." : "register"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
