import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import AdminBackButton from "@/components/custom/AdminBackButton";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 overflow-x-hidden flex">
        {/* Sidebar */}
        <AppSidebar />

        {/* Content */}
        <SidebarInset className="flex-1 min-w-0">
          <header className="flex h-14 items-center gap-2 px-4 border-b border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 backdrop-blur">
            <SidebarTrigger />
            <AdminBackButton />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Admin dashboard
            </span>
          </header>

          <main className="container mx-auto px-4 py-8">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
