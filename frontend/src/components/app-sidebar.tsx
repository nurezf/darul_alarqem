"use client";

import {
  Video,
  BookOpenCheck,
  User,
  Search,
  Settings,
  PackageOpen,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items = [
  {
    title: "Courses",
    url: "/admin-dashboard/manage-course",
    icon: BookOpenCheck,
  },
  { title: "Users", url: "/admin-dashboard/manage-user", icon: User },
  {
    title: "Course Descriptions",
    url: "/admin-dashboard/course-description",
    icon: PackageOpen,
  },
  { title: "Conference Call", url: "/admin-dashboard/send-mail", icon: Video },
  { title: "Search", url: "/admin-dashboard/search", icon: Search },
  { title: "Settings", url: "/admin-dashboard/settings", icon: Settings },
];

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const handleClick = (url: string) => router.push(url);

  return (
    <Sidebar className="w-64 shrink-0 border-r border-gray-200 dark:border-gray-800">
      <SidebarContent className="pt-6">
        {/* Header */}
        <div className="px-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-gray-900 font-bold">
              DA
            </div>
            <div>
              <div className="text-sm font-semibold">Admin</div>
              <div className="text-xs text-muted-foreground">Dashboard</div>
            </div>
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = pathname?.startsWith(item.url) ?? false;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => handleClick(item.url)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded-md transition-colors duration-150 ${
                          isActive
                            ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900"
                        }`}
                      >
                        <item.icon className="w-4 h-4" />
                        <span className="capitalize">{item.title}</span>
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
