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
  {
    title: "user",
    url: "/admin-dashboard/manage-user",
    icon: User,
  },
  {
    title: "course description",
    url: "/admin-dashboard/course-description",
    icon: PackageOpen,
  },
  {
    title: "create conference call",
    url: "/student/video",
    icon: Video,
  },
  {
    title: "Search",
    url: "#",
    icon: Search,
  },
  {
    title: "Settings",
    url: "#",
    icon: Settings,
  },
];

export function AppSidebar() {
  const router = useRouter();

  const handleClick = (url: string) => {
    router.push(url);
  };

  return (
      <Sidebar className="mr-2">
        <SidebarContent className="pt-10">
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <a onClick={() => handleClick(item.url)}>
                          <item.icon />
                          <span>{item.title}</span>
                        </a>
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
