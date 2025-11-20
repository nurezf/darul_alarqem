import NavBar from "@/components/custom/NavBar";

import React from "react";

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <NavBar />
      <div className="pt-20">{children}</div>
    </div>
  );
};

export default layout;
