"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Home, BookOpen, User, Receipt } from "lucide-react";
import { usePathname } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [decode, setDecode] = useState({});

  useEffect(() => {
    const token = localStorage.getItem("token");
    console.log(token);
    const decoded = jwtDecode(token);
    setDecode(decoded);
    console.log(decode);
    // Optional: Fetch courses from API
    // const fetchCourses = async () => {
    //   const res = await fetch("/api/courses", { headers: { Authorization: `Bearer ${token}` } });
    //   const data = await res.json();
    //   setCourses(data);
    // };
    // if (token) fetchCourses();
  }, []);
  const pathname = usePathname();

  const navItems = [
    { title: "Dashboard", href: "/student/student-dashboard", icon: Home },
    {
      title: "My Courses",
      href: "/student/student-dashboard/courses",
      icon: BookOpen,
    },
    {
      title: "Profile",
      href: "/student/student-dashboard/profile",
      icon: User,
    },
    {
      title: "Payment",
      href: "/student/student-dashboard/payment",
      icon: Receipt,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-8 items-center">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" className="mr-4 px-2 lg:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 pr-0">
              <div className="space-y-4 p-4">
                <h4 className="font-medium">Student Dashboard</h4>
                <nav className="flex flex-col space-y-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          active
                            ? "bg-amber-50 text-amber-700"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {item.title}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <h1 className="text-lg font-semibold">Welcome, {decode.email}</h1>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0">
          <div className="sticky top-0 h-screen pt-6 pb-8 overflow-y-auto bg-white/70 dark:bg-gray-900/70 backdrop-blur border-r border-gray-200 dark:border-gray-800">
            <div className="px-4">
              <h4 className="text-sm font-semibold mb-4">Navigation</h4>
              <nav className="flex flex-col space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        active
                          ? "bg-amber-50 text-amber-700"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </aside>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
