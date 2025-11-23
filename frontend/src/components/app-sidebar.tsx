"use client";

import {
  Video,
  BookOpenCheck,
  User,
  Search,
  Settings,
  PackageOpen,
} from "lucide-react";
import { useRouter } from "next/navigation";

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
    title: "course",
    url: "/admin-dashboard/manage-course",
    icon: BookOpenCheck,
  },
  { title: "user", url: "/admin-dashboard/manage-user", icon: User },
  {
    title: "course description",
    url: "/admin-dashboard/course-description",
    icon: PackageOpen,
  },
  { title: "create conference call", url: "/student/video", icon: Video },
  { title: "Search", url: "#", icon: Search },
  { title: "Settings", url: "#", icon: Settings },
];

export function AppSidebar() {
  const router = useRouter();
  const handleClick = (url: string) => router.push(url);

  return (
    <Sidebar className="w-64 shrink-0 border-r border-gray-200 dark:border-gray-800">
      <SidebarContent className="pt-10">
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <button
                      onClick={() => handleClick(item.url)}
                      className="flex items-center gap-2 w-full text-left"
                    >
                      <item.icon className="size-4" />
                      <span className="capitalize">{item.title}</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
