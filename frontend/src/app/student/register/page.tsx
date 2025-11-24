"use client";

import { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Stepper from "@/components/stepper";
import useUserStore from "@/store/userStore";

// ----------------------
// Zod schema (includes confirm password check)
// ----------------------
const schema = z
  .object({
    name: z.string().min(2, "ስም ቢያንስ 2 ፊደላት መሆን አለበት"),
    email: z.string().email("እባክዎ ትክክለኛ ኢሜይል ያስገቡ"),
    phone: z.string().regex(/^\d{9,15}$/, "ስልክ ቁጥር 9-15 ቁምፊ መሆን አለበት"),
    address: z.string().min(3, "አድራሻ ቢያንስ 3 ፊደላት"),
    age: z.string().refine(
      (v) => {
        const n = Number(v);
        return !Number.isNaN(n) && n > 4 && n < 120;
      },
      { message: "እድሜ አገባ" }
    ),
    gender: z.enum(["male", "female"], { required_error: "ፆታ ይምረጡ" }),
    type: z.enum(["hifth", "nazra", "tajweed", "kitab"], {
      required_error: "የፕሮግራሙን አይነት ይምረጡ",
    }),
    password: z.string().min(6, "የይለፍ ቃል ቢያንስ 6 ቁምፊ"),
    confirmPassword: z.string().min(6, "የይለፍ ቃል እርስ በርስ መሆን አለበት"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "የይለፍ ቃል አይማሳገብም",
  });

type FormValues = z.infer<typeof schema>;

// ----------------------
// Component
// ----------------------
export default function RegisterPage() {
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);
  const setToken = useUserStore((s) => s.setToken);

  const [step, setStep] = useState<number>(1);
  const totalSteps = 3;
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid, isSubmitting },
    getValues,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      age: "",
      gender: "male",
      type: "hifth",
      password: "",
      confirmPassword: "",
    },
  });

  // watch values for per-step validation
  const watchAll = watch();

  // per-step validators
  const isStep1Valid = () =>
    Boolean(
      watchAll.name?.trim().length >= 2 &&
        watchAll.email?.trim() &&
        /^\d{9,15}$/.test(watchAll.phone ?? "")
    );

  const isStep2Valid = () =>
    Boolean(
      watchAll.type &&
        watchAll.gender &&
        !Number.isNaN(Number(watchAll.age)) &&
        Number(watchAll.age) > 4
    );

  const isStepPasswordValid = () =>
    Boolean(
      watchAll.password?.length >= 6 &&
        watchAll.password === watchAll.confirmPassword
    );

  // progress titles (Amharic)
  const titles = ["መረጃ", "ፕሮግራም", "የይለፍ ቃል"];

  // ----------------- create student -----------------
  const createStudent = async (data: FormValues) => {
    try {
      setCreating(true);
      // prepare payload matching your backend fields
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        address: data.address,
        age: data.age,
        gender: data.gender,
        type: data.type,
        status: "pending",
      };

      const res = await fetch("http://localhost:4000/api/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message || "Server Error");
      }

      // assume backend returns { token, student }
      const token = json.token;
      const student = json.student;

      // save token + set zustand store
      if (token) {
        localStorage.setItem("token", token);
        setToken(token);
      }
      if (student) {
        setUser(student);
      }

      toast.success("ምዝገባ ተሳክቷል");
      // move to screenshot step
      setStep(3);

      return { token, student };
    } catch (err: any) {
      toast.error(err.message || "አስተካክል አልተሳካም");
      throw err;
    } finally {
      setCreating(false);
    }
  };

  // ----------------- upload screenshot after creation -----------------
  const uploadScreenshot = async () => {
    try {
      if (!screenshot) {
        toast.error("እባክዎ ምስል ይምረጡ");
        return;
      }

      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("የይለፍ ማረጋገጫ አልተገኘም");
        return;
      }

      setUploading(true);

      const fd = new FormData();
      fd.append("screenshot", screenshot);

      // endpoint that requires auth (your backend uses authUser)
      const res = await fetch(
        "http://localhost:4000/api/student/uploadScreenshot",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: fd,
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message || "Upload failed");
      }

      toast.success("ምስል ተስተካክሏል");
      // optional: update user in store with new filepath returned by backend
      if (json.filepath || json.student) {
        if (json.student) setUser(json.student);
      }

      // redirect
      router.push("/student/student-dashboard");
    } catch (err: any) {
      toast.error(err.message || "አልተሳካም");
    } finally {
      setUploading(false);
    }
  };

  // handlers for next/back
  const handleNext = () => {
    if (step === 1) {
      if (!isStep1Valid()) {
        toast.error("እባክዎ የመረጃ ቦታዎችን ይሙሉ");
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!isStep2Valid()) {
        toast.error("እባክዎ የፕሮግራሙን ቦታዎች ይሙሉ");
        return;
      }
      setStep(3);
      return;
    }
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  // Submit at step 2: create account (we put create inside handleSubmit of react-hook-form)
  const onSubmit = async (data: FormValues) => {
    // create student then proceed to upload step (3)
    try {
      await createStudent(data);
    } catch (e) {
      // error handled in createStudent
    }
  };
  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <Card className="w-full max-w-2xl rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl p-6">
        {/* Stepper */}
        <div className="mb-6">
          <Stepper step={step} total={totalSteps} titles={titles} />
        </div>

        <CardHeader>
          <CardTitle className="text-2xl font-extrabold text-center text-gray-900 dark:text-white">
            የተማሪ ምዝገባ
          </CardTitle>
        </CardHeader>

        <CardContent className="mt-6">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="grid grid-cols-1 gap-5">
              <div>
                <Label>ሙሉ ስም</Label>
                <Input
                  {...register("name")}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
                {errors.name && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <Label>ኢሜይል</Label>
                <Input
                  type="email"
                  {...register("email")}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
                {errors.email && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <Label>ስልክ</Label>
                <Input
                  {...register("phone")}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
                {errors.phone && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <Label>አድራሻ</Label>
                <Input
                  {...register("address")}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
                {errors.address && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.address?.message}
                  </p>
                )}
              </div>

              <div>
                <Label>ዕድሜ</Label>
                <Input
                  type="number"
                  {...register("age")}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
                {errors.age && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.age.message}
                  </p>
                )}
              </div>

              <div className="flex justify-between mt-6">
                <Button variant="outline" disabled>
                  ተመለስ
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={!isStep1Valid()}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                >
                  ቀጣይ
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
              <div>
                <Label>ፕሮግራም ይምረጡ</Label>
                <select
                  {...register("type")}
                  className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
                >
                  <option value="hifth">ሂፍዝ</option>
                  <option value="nazra">ናዝራ</option>
                  <option value="tajweed">ተጅዊድ</option>
                  <option value="kitab">ኪታብ</option>
                </select>
                {errors.type && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.type.message}
                  </p>
                )}
              </div>

              <div>
                <Label>ፆታ</Label>
                <select
                  {...register("gender")}
                  className="w-full rounded-lg border px-3 py-2 bg-white/60 dark:bg-gray-900 focus:ring-2 focus:ring-amber-500"
                >
                  <option value="male">ወንድ</option>
                  <option value="female">ሴት</option>
                </select>
                {errors.gender && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.gender.message}
                  </p>
                )}
              </div>

              <div>
                <Label>የይለፍ ቃል</Label>
                <Input
                  type="password"
                  {...register("password")}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
                {errors.password && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <Label>የይለፍ ቃል እርስ በርስ</Label>
                <Input
                  type="password"
                  {...register("confirmPassword")}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
                {errors.confirmPassword && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="flex justify-between mt-6">
                <Button variant="outline" type="button" onClick={handleBack}>
                  ተመለስ
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !isStepPasswordValid()}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                >
                  መመዝገብ
                </Button>
              </div>
            </form>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="grid gap-5">
              <div>
                <Label>የክፍያ ማስረጃ (screenshot)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
                  className="bg-white/60 dark:bg-gray-900 border focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-between mt-6">
                <Button variant="outline" onClick={handleBack}>
                  ተመለስ
                </Button>
                <Button
                  onClick={uploadScreenshot}
                  disabled={!screenshot || uploading}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6"
                >
                  {uploading ? "እየተስተካከለ..." : "መስሪያ ላይ ላክ"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Background glow */}
      <div className="absolute inset-0 -z-10 blur-[120px] opacity-20 bg-gradient-to-r from-amber-500 to-yellow-400 pointer-events-none" />
    </div>
  );
}
