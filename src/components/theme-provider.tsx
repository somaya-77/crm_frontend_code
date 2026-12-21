"use client";
import { useServerInsertedHTML } from "next/navigation";
import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";

type Theme = "light" | "dark";

const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: "light",
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

const initScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

const apply = (t: Theme) =>
  document.documentElement.classList.toggle("dark", t === "dark");

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setState] = useState<Theme>("light");
  const inserted = useRef(false);

  // يتضاف في HTML من السيرفر بس
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: initScript }} />;
  });

  useLayoutEffect(() => {
    let saved: Theme = "light";
    try {
      if (localStorage.getItem("theme") === "dark") saved = "dark";
    } catch {}
    setState(saved);
    apply(saved);
  }, []);

  const setTheme = (t: Theme) => {
    setState(t);
    apply(t);
    try {
      localStorage.setItem("theme", t);
    } catch {}
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}