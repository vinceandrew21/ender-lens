"use client";

import dynamic from "next/dynamic";

// The 360 viewer uses WebGL and window, so it only renders in the browser.
export const Tour = dynamic(() => import("./tour-viewer").then((m) => m.TourViewer), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-night" />,
});
