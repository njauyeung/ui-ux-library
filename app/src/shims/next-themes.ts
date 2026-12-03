import { useEffect, useState } from "react";
const read = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");
export function useTheme() {
  const [t, setT] = useState(read);
  useEffect(() => { const mo = new MutationObserver(() => setT(read())); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); return () => mo.disconnect(); }, []);
  return { theme: t, resolvedTheme: t, systemTheme: t, themes: ["light", "dark"], setTheme: (v: string) => document.documentElement.classList.toggle("dark", v === "dark") };
}
export const ThemeProvider = ({ children }: any) => children;
