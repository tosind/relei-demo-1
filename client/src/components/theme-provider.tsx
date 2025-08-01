import { createContext, useContext, useEffect, useState } from "react";

type Theme = "default" | "blue" | "green" | "amber" | "mono";
type Scaling = "normal" | "scaled";

interface ThemeProviderState {
  theme: Theme;
  scaling: Scaling;
  setTheme: (theme: Theme) => void;
  setScaling: (scaling: Scaling) => void;
}

const initialState: ThemeProviderState = {
  theme: "blue",
  scaling: "normal",
  setTheme: () => null,
  setScaling: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "blue",
  defaultScaling = "normal",
  ...props
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
  defaultScaling?: Scaling;
}) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("theme") as Theme) || defaultTheme
  );
  const [scaling, setScaling] = useState<Scaling>(
    () => (localStorage.getItem("scaling") as Scaling) || defaultScaling
  );

  useEffect(() => {
    const root = document.documentElement;
    
    // Remove all theme classes
    root.classList.remove(
      "theme-default", "theme-default-scaled",
      "theme-blue", "theme-blue-scaled", 
      "theme-green", "theme-green-scaled",
      "theme-amber", "theme-amber-scaled",
      "theme-mono", "theme-mono-scaled"
    );
    
    // Add current theme class
    const themeClass = scaling === "scaled" ? `theme-${theme}-scaled` : `theme-${theme}`;
    root.classList.add(themeClass);
  }, [theme, scaling]);

  const value = {
    theme,
    scaling,
    setTheme: (theme: Theme) => {
      localStorage.setItem("theme", theme);
      setTheme(theme);
    },
    setScaling: (scaling: Scaling) => {
      localStorage.setItem("scaling", scaling);
      setScaling(scaling);
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};