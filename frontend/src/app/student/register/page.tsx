"use client";

import { useState } from "react";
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

// ✅ Zod schema for validation with Amharic messages
const studentSchema = z.object({
  name: z.string().min(2, "ስም ቢያንስ 2 ፊደላት መሆን አለበት"),
  email: z.string().email("የማያገለግል ኢሜይል"),
  password: z.string().min(6, "የይለፍ ቃል ቢያንስ 6 ቁምፊዎች መሆን አለበት"),
  phone: z.string().regex(/^\d{10,15}$/, "የስልክ ቁጥር ከ10-15 አሃዞች መሆን አለበት"),
  address: z.string().min(3, "አድራሻው በጣም አጭር ነው"),
  gender: z.enum(["male", "female"], { required_error: "እባክዎ ጾታ ይምረጡ" }),
  type: z.enum(["hifth", "nazra", "tajweed", "kitab"], {
    required_error: "እባክዎ የፕሮግራም አይነት ይምረጡ",
  }),
  age: z
    .string()
    .refine((val) => Number(val) > 4 && Number(val) < 100, "የማያገለግል ዕድሜ"),
  status: z.string().default("pending"),
});

type StudentFormData = z.infer<typeof studentSchema>;

export default function CreateStudentForm() {
  const router = useRouter();
  const [language, setLanguage] = useState("en"); // 'en' or 'am'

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

      console.log(res);

      if (!res.ok) throw new Error("Failed to create student");
      const result = await res.json();
      console.log(result.token);

      localStorage.setItem("token", result.token);

      console.log("Student created:", result);
      toast.success("Student created successfully", {
        description: result.name,
      });
      router.push("/student/student-dashboard");
      reset();
    } catch (err: any) {
      toast.error("Error creating student", {
        description: err.message,
      });
    }
  };

  const t = (en: string, am: string) => (language === "en" ? en : am);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-xl border shadow-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold text-center flex-1">
              {t("Create Account", "መለያ ፍጠር")}
            </CardTitle>
            <Select onValueChange={setLanguage} defaultValue="en">
              <SelectTrigger className="w-24">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="am">አማርኛ</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Name */}
            <div>
              <Label htmlFor="name">{t("Name", "ስም")}</Label>
              <Input
                {...register("name")}
                placeholder={t("Enter your name", "ስምዎን ያስገቡ")}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email">{t("Email", "ኢሜይል")}</Label>
              <Input
                type="email"
                {...register("email")}
                placeholder={t("Enter your email", "ኢሜይልዎን ያስገቡ")}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password">{t("Password", "የይለፍ ቃል")}</Label>
              <Input
                type="password"
                {...register("password")}
                placeholder={t("Enter your password", "የይለፍ ቃልዎን ያስገቡ")}
              />
              {errors.password && (
                <p className="text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <Label htmlFor="phone">{t("Phone", "ስልክ")}</Label>
              <Input
                {...register("phone")}
                placeholder={t("Enter your phone number", "ስልክ ቁጥርዎን ያስገቡ")}
              />
              {errors.phone && (
                <p className="text-sm text-red-500">{errors.phone.message}</p>
              )}
            </div>

            {/* Address */}
            <div>
              <Label htmlFor="address">{t("Address", "አድራሻ")}</Label>
              <Input
                {...register("address")}
                placeholder={t("Enter your address", "አድራሻዎን ያስገቡ")}
              />
              {errors.address && (
                <p className="text-sm text-red-500">{errors.address.message}</p>
              )}
            </div>

            {/* Age */}
            <div>
              <Label htmlFor="age">{t("Age", "ዕድሜ")}</Label>
              <Input
                type="number"
                {...register("age")}
                placeholder={t("Enter your age", "እድሜዎን ያስገቡ")}
              />
              {errors.age && (
                <p className="text-sm text-red-500">{errors.age.message}</p>
              )}
            </div>

            {/* Gender */}
            <div>
              <Label>{t("Gender", "ጾታ")}</Label>
              <Select
                onValueChange={(val) =>
                  setValue("gender", val as "male" | "female")
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("Select gender", "ጾታ ይምረጡ")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">{t("Male", "ወንድ")}</SelectItem>
                  <SelectItem value="female">{t("Female", "ሴት")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && (
                <p className="text-sm text-red-500">{errors.gender.message}</p>
              )}
            </div>

            {/* Type */}
            <div>
              <Label>{t("Program Type", "የፕሮግራም አይነት")}</Label>
              <Select
                onValueChange={(val) =>
                  setValue(
                    "type",
                    val as "hifth" | "nazra" | "tajweed" | "kitab"
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("Select type", "አይነት ይምረጡ")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hifth">{t("Hifth", "ሂፍዝ")}</SelectItem>
                  <SelectItem value="nazra">{t("Nazra", "ናዝራ")}</SelectItem>
                  <SelectItem value="tajweed">
                    {t("Tajweed", "ተጅዊድ")}
                  </SelectItem>
                  <SelectItem value="kitab">{t("Kitab", "ኪታብ")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-sm text-red-500">{errors.type.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full md:col-span-2"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t("Registering...", "እየተመዘገበ ነው...")
                : t("Register", "ይመዝገቡ")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
