"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function AdminBackButton() {
  const pathname = usePathname();
  const router = useRouter();

  // Hide the button on the main dashboard page
  if (!pathname) return null;
  if (pathname === "/admin-dashboard" || pathname === "/admin-dashboard/")
    return null;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => router.push("/admin-dashboard")}
    >
      Back
    </Button>
  );
}
