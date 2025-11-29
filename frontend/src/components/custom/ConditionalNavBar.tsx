"use client";

import React from "react";
import { usePathname } from "next/navigation";
import NavBar from "./NavBar";

export default function ConditionalNavBar() {
  const pathname = usePathname();

  // Hide NavBar for student dashboard and its subroutes
  if (pathname && pathname.startsWith("/student/student-dashboard")) {
    return null;
  }

  return <NavBar />;
}
