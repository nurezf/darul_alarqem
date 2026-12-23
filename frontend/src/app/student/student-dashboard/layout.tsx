"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Home, BookOpen, User, Receipt, LogOut } from "lucide-react";

const dashboard = "/student/student-dashboard";
const items = [
  { title: "Overview", href: dashboard, icon: Home },
  { title: "My courses", href: dashboard + "#courses", icon: BookOpen },
  { title: "Profile", href: dashboard + "#profile", icon: User },
  { title: "Payment", href: dashboard + "/payment", icon: Receipt },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const nav = <nav className="space-y-1" aria-label="Student dashboard">
    {items.map(({ title, href, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted ${pathname === href ? "bg-muted font-semibold" : ""}`}>
      <Icon size={18} /> {title}
    </Link>)}
    <Link href="/student/home" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm underline">Academy home</Link>
    <button className="flex items-center gap-3 px-3 py-2 text-sm" onClick={() => {
      localStorage.removeItem("token"); router.push("/login");
    }}><LogOut size={18} /> Sign out</button>
  </nav>;
  return <div className="min-h-screen bg-background">
    <header className="flex items-center gap-3 border-b px-4 py-3 lg:hidden">
      <button aria-label="Toggle dashboard navigation" aria-expanded={open} onClick={() => setOpen(!open)}><Menu /></button>
      <span className="font-semibold">Student dashboard</span>
    </header>
    {open && <div className="border-b p-4 lg:hidden">{nav}</div>}
    <div className="flex">
      <aside className="hidden min-h-screen w-60 shrink-0 border-r p-5 lg:block">
        <p className="mb-5 text-lg font-bold">Darul Alarqem</p>{nav}
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  </div>;
}
