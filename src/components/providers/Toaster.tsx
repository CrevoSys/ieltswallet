"use client";

import { ToastContainer } from "react-toastify";
import { useTheme } from "next-themes";

/** One app-wide container for react-toastify; follows the light/dark theme. */
export function Toaster() {
  const { resolvedTheme } = useTheme();
  return <ToastContainer position="top-right" autoClose={4000} newestOnTop theme={resolvedTheme === "dark" ? "dark" : "light"} />;
}
