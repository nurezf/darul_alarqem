import NavBar from "@/components/custom/NavBar";
import Footer from "@/components/custom/Footer";

import React from "react";

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-grow pt-20">{children}</main>
      <Footer />
    </div>
  );
};

export default layout;
