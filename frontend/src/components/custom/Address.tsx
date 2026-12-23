"use client";

import dynamic from "next/dynamic";

const AddressMap = dynamic(() => import("./AddressMap"), {
  ssr: false,
  loading: () => <div aria-label="Loading map" className="h-[40vh] rounded-3xl bg-muted" />,
});

export default function Address() {
  return <AddressMap />;
}
