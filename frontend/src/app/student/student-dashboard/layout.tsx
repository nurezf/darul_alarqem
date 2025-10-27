"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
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
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" className="mr-4 px-2 lg:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 pr-0">
              <div className="space-y-4 p-4">
                <h4 className="font-medium">Student Dashboard</h4>
                <NavigationMenu>
                  <NavigationMenuList className="flex flex-col space-y-2">
                    <NavigationMenuItem>
                      <Link
                        href="/dashboard"
                        className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-accent"
                      >
                        Dashboard
                      </Link>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                      <Link
                        href="/dashboard/courses"
                        className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-accent"
                      >
                        My Courses
                      </Link>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                      <Link
                        href="/dashboard/profile"
                        className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-accent"
                      >
                        Profile
                      </Link>
                    </NavigationMenuItem>
                  </NavigationMenuList>
                </NavigationMenu>
              </div>
            </SheetContent>
          </Sheet>
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <h1 className="text-lg font-semibold">Welcome, {decode.email}</h1>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-64 flex-col border-r bg-background lg:flex">
          <div className="flex flex-col space-y-2 p-4">
            <h4 className="font-medium">Navigation</h4>
            <NavigationMenu>
              <NavigationMenuList className="flex flex-col space-y-2">
                <NavigationMenuItem>
                  <Link
                    href="/dashboard"
                    className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-accent"
                  >
                    Dashboard
                  </Link>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <Link
                    href="/dashboard/courses"
                    className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-accent"
                  >
                    My Courses
                  </Link>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <Link
                    href="/dashboard/profile"
                    className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-accent"
                  >
                    Profile
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        </aside>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
