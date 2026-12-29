"use client";

import dynamic from "next/dynamic";

export const EditorLoader = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <div className="h-40" />,
});
