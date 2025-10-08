import React, { createContext, useContext, useState, useEffect } from "react";
import type { MantineColorScheme } from "@mantine/core";

interface ColorSchemeContextType {
  colorScheme: MantineColorScheme;
  resolvedColorScheme: "light" | "dark";
  toggleColorScheme: () => void;
  setColorScheme: (scheme: MantineColorScheme) => void;
  isLoading: boolean;
}

const ColorSchemeContext = createContext<ColorSchemeContextType | undefined>(
  undefined
);

export const useColorScheme = () => {
  const context = useContext(ColorSchemeContext);
  if (!context) {
    throw new Error("useColorScheme must be used within a ColorSchemeProvider");
  }
  return context;
};

interface ColorSchemeProviderProps {
  children: React.ReactNode;
  defaultColorScheme?: MantineColorScheme;
}

export const ColorSchemeProvider: React.FC<ColorSchemeProviderProps> = ({
  children,
  defaultColorScheme = "light",
}) => {
  // Initialize with default, will be updated after hydration
  const [colorScheme, setColorSchemeState] =
    useState<MantineColorScheme>(defaultColorScheme);

  // Track computed color scheme separately to avoid SSR issues
  const [computedColorScheme, setComputedColorScheme] = useState<
    "light" | "dark"
  >(defaultColorScheme === "auto" ? "light" : defaultColorScheme);

  // Track loading state
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize from localStorage after component mounts (client-side only)
  useEffect(() => {
    // Check localStorage first
    const stored = localStorage.getItem("mantine-color-scheme");
    if (stored === "light" || stored === "dark" || stored === "auto") {
      setColorSchemeState(stored as MantineColorScheme);
      setIsLoading(false);
      return;
    }

    // Check system preference
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      setColorSchemeState("dark");
      setIsLoading(false);
      return;
    }

    // Use default if nothing else is available
    setColorSchemeState(defaultColorScheme);
    setIsLoading(false);
  }, [defaultColorScheme]);

  // Listen for system theme changes when in auto mode
  useEffect(() => {
    if (colorScheme !== "auto" || typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      // Force re-render when system theme changes
      setColorSchemeState("auto");
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [colorScheme]);

  // Save to localStorage whenever it changes (client-side only)
  useEffect(() => {
    localStorage.setItem("mantine-color-scheme", colorScheme);
  }, [colorScheme]);

  const toggleColorScheme = () => {
    setColorSchemeState((current) => {
      if (current === "light") return "dark";
      if (current === "dark") return "auto";
      return "light";
    });
  };

  const setColorScheme = (scheme: MantineColorScheme) => {
    setColorSchemeState(scheme);
  };

  // Compute the actual color scheme when in auto mode (client-side only)
  useEffect(() => {
    if (colorScheme === "auto") {
      if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        setComputedColorScheme("dark");
      } else {
        setComputedColorScheme("light");
      }
    } else {
      setComputedColorScheme(colorScheme);
    }
  }, [colorScheme]);

  // Apply color scheme to document
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute(
        "data-mantine-color-scheme",
        computedColorScheme
      );
    }
  }, [computedColorScheme]);

  return (
    <ColorSchemeContext.Provider
      value={{
        colorScheme,
        resolvedColorScheme: computedColorScheme,
        toggleColorScheme,
        setColorScheme,
        isLoading,
      }}
    >
      {children}
    </ColorSchemeContext.Provider>
  );
};
