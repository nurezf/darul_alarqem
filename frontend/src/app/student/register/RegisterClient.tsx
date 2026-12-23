"use client";

import dynamic from "next/dynamic";

const RegisterForm = dynamic(() => import("./RegisterForm"), {
  ssr: false,
  loading: () => <p className="p-8 text-center">Loading registration…</p>,
});

export default function RegisterClient() {
  return <RegisterForm />;
}
