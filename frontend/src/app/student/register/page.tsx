"use client";

import { useState } from "react";
import API_BASE from "@/lib/api";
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
// VALIDATION SCHEMA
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
        return !isNaN(n) && n > 4 && n < 120;
      },
      { message: "እድሜ አገባ" }
    ),
    gender: z.enum(["male", "female"], { message: "ፆታ ይምረጡ" }),
    type: z.enum(["hifth", "nazra", "tajweed", "kitab"], {
      message: "የፕሮግራሙን አይነት ይምረጡ",
    }),
    password: z.string().min(6, "የይለፍ ቃል ቢያንስ 6 ቁምፊ"),
    confirmPassword: z.string().min(6, "የይለፍ ቃል እርስ በርስ መሆን አለበት"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "የይለፍ ቃል አይመሳሰልም!",
  });

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);
  const setToken = useUserStore((s) => s.setToken);

  const [step, setStep] = useState<number>(1);
  const totalSteps = 2;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
  });

  const watchAll = watch();

  // --------------- Step Validations ----------------
  const isStep1Valid = () =>
    watchAll.name?.length >= 2 &&
    watchAll.email &&
    /^\d{9,15}$/.test(watchAll.phone ?? "") &&
    watchAll.address?.length >= 3 &&
    Number(watchAll.age) > 4;

  const isStep2Valid = () =>
    watchAll.type &&
    watchAll.gender &&
    watchAll.password?.length >= 6 &&
    watchAll.password === watchAll.confirmPassword;

  // ----------------- Create Student ----------------
  const createStudent = async (data: FormValues) => {
    try {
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

      const res = await fetch(`${API_BASE}/api/student`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Server Error");

      const { token, student } = json;

      localStorage.setItem("token", token);
      setToken(token);
      setUser(student);

      toast.success("ምዝገባ ተሳክቷል!");

      router.push("/student/student-dashboard");
    } catch (err: any) {
      toast.error(err.message || "አልተሳካም");
    }
  };

  // ----------------- Steps Navigation ----------------
  const handleNext = () => {
    if (step === 1 && !isStep1Valid()) {
      toast.error("እባክዎ የመጀመሪያውን መረጃ ይሙሉ");
      return;
    }
    setStep(2);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  // ----------------- Submit ----------------
  const onSubmit = async (data: FormValues) => {
    if (!isStep2Valid()) {
      toast.error("የተጨማሪ መረጃዎችን ተጠንቀቁ");
      return;
    }
    await createStudent(data);
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <Card className="w-full max-w-2xl rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 bg-white/70 dark:bg-white/10 backdrop-blur-xl p-6">
        <div className="mb-6">
          <Stepper
            step={step}
            total={totalSteps}
            titles={["መረጃ", "ፕሮግራም & የይለፍ ቃል"]}
          />
        </div>

        <CardHeader>
          <CardTitle className="text-2xl font-extrabold text-center text-gray-900 dark:text-white">
            የተማሪ ምዝገባ
          </CardTitle>
        </CardHeader>

        <CardContent className="mt-6">
          {/* ---------------- STEP 1 ---------------- */}
          {step === 1 && (
            <div className="grid grid-cols-1 gap-5">
              <div>
                <Label>ሙሉ ስም</Label>
                <Input {...register("name")} />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div>
                <Label>ኢሜይል</Label>
                <Input type="email" {...register("email")} />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div>
                <Label>ስልክ</Label>
                <Input {...register("phone")} />
                {errors.phone && (
                  <p className="text-sm text-red-500">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <Label>አድራሻ</Label>
                <Input {...register("address")} />
                {errors.address && (
                  <p className="text-sm text-red-500">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div>
                <Label>ዕድሜ</Label>
                <Input type="number" {...register("age")} />
                {errors.age && (
                  <p className="text-sm text-red-500">{errors.age.message}</p>
                )}
              </div>

              <div className="flex justify-end mt-6">
                <Button
                  onClick={handleNext}
                  disabled={!isStep1Valid()}
                  className="bg-amber-600 text-white"
                >
                  ቀጣይ
                </Button>
              </div>
            </div>
          )}

          {/* ---------------- STEP 2 ---------------- */}
          {step === 2 && (
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
              <div>
                <Label>ፕሮግራም</Label>
                <select
                  {...register("type")}
                  className="w-full rounded-lg border px-3 py-2 dark:bg-gray-900"
                >
                  <option value="hifth">ሂፍዝ</option>
                  <option value="nazra">ናዝራ</option>
                  <option value="tajweed">ተጅዊድ</option>
                  <option value="kitab">ኪታብ</option>
                </select>
              </div>

              <div>
                <Label>ፆታ</Label>
                <select
                  {...register("gender")}
                  className="w-full rounded-lg border px-3 py-2 dark:bg-gray-900"
                >
                  <option value="male">ወንድ</option>
                  <option value="female">ሴት</option>
                </select>
              </div>

              <div>
                <Label>የይለፍ ቃል</Label>
                <Input type="password" {...register("password")} />
              </div>

              <div>
                <Label>የይለፍ ቃል እርስ በርስ</Label>
                <Input type="password" {...register("confirmPassword")} />
              </div>

              <div className="flex justify-between mt-6">
                <Button type="button" onClick={handleBack} variant="outline">
                  ተመለስ
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !isStep2Valid()}
                  className="bg-amber-600 text-white"
                >
                  መመዝገብ
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
