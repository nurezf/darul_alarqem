import ConditionalNavBar from "@/components/custom/ConditionalNavBar";
import ConditionalFooter from "@/components/custom/ConditionalFooter";

import React from "react";

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <ConditionalNavBar />
      <main className="flex-grow pt-20">{children}</main>
      <ConditionalFooter />
    </div>
  );
};

export default layout;
