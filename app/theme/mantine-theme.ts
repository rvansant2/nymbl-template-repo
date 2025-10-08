import { createTheme, rem } from "@mantine/core";
import type { MantineColorsTuple, MantineTheme } from "@mantine/core";

// Define custom color palettes
const primaryColor: MantineColorsTuple = [
  "#e6f2ff", // 0 - lightest
  "#bdd9ff", // 1
  "#94c0ff", // 2
  "#6ba7ff", // 3
  "#428eff", // 4
  "#1975ff", // 5 - main
  "#0079DD", // 6 - slightly darker (matching your ag-grid theme)
  "#005cb3", // 7
  "#004080", // 8
  "#002966", // 9 - darkest
];

const secondaryColor: MantineColorsTuple = [
  "#f0f4f8",
  "#d9e2ec",
  "#bcccdc",
  "#9fb3c8",
  "#829ab1",
  "#627d98",
  "#486581",
  "#334e68",
  "#243b53",
  "#102a43",
];

const successColor: MantineColorsTuple = [
  "#e6f9f1",
  "#b8efd9",
  "#8ae5c1",
  "#5cdba9",
  "#2ed191",
  "#00c779",
  "#00a362",
  "#007f4c",
  "#005b36",
  "#003720",
];

const warningColor: MantineColorsTuple = [
  "#fff9e6",
  "#ffefb8",
  "#ffe58a",
  "#ffdb5c",
  "#ffd12e",
  "#ffc700",
  "#d1a300",
  "#a37f00",
  "#755b00",
  "#473700",
];

const dangerColor: MantineColorsTuple = [
  "#ffe6e9",
  "#ffb8c1",
  "#ff8a99",
  "#ff5c71",
  "#ff2e49",
  "#ff0021",
  "#d1001b",
  "#a30015",
  "#75000f",
  "#470009",
];

// Create the custom theme
export const theme = createTheme({
  // Font configuration
  fontFamily:
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  fontFamilyMonospace:
    '"SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, "Courier New", monospace',

  // Headings configuration
  headings: {
    fontFamily:
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontWeight: "600",
    sizes: {
      h1: { fontSize: rem(36), lineHeight: "1.2" },
      h2: { fontSize: rem(28), lineHeight: "1.3" },
      h3: { fontSize: rem(22), lineHeight: "1.4" },
      h4: { fontSize: rem(18), lineHeight: "1.5" },
      h5: { fontSize: rem(16), lineHeight: "1.6" },
      h6: { fontSize: rem(14), lineHeight: "1.7" },
    },
  },

  // Color configuration
  colors: {
    primary: primaryColor,
    secondary: secondaryColor,
    success: successColor,
    warning: warningColor,
    danger: dangerColor,
  },

  // Set primary color
  primaryColor: "primary",

  // Set primary shade for light and dark color schemes
  primaryShade: { light: 6, dark: 7 },

  // Font sizes
  fontSizes: {
    xs: rem(11),
    sm: rem(13),
    md: rem(14),
    lg: rem(16),
    xl: rem(18),
  },

  // Line heights
  lineHeights: {
    xs: "1.4",
    sm: "1.45",
    md: "1.55",
    lg: "1.6",
    xl: "1.65",
  },

  // Spacing
  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(20),
    xl: rem(24),
  },

  // Border radius
  radius: {
    xs: rem(2),
    sm: rem(4),
    md: rem(6),
    lg: rem(8),
    xl: rem(12),
  },
  defaultRadius: "md",

  // Shadows
  shadows: {
    xs: "0 1px 2px rgba(0, 0, 0, 0.05)",
    sm: "0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)",
    md: "0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)",
    xl: "0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)",
  },

  // Other theme tokens
  other: {
    // Custom transitions
    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
    transitionDuration: "150ms",

    // Custom spacing scale
    spacing: {
      xxs: rem(4),
      xxxl: rem(32),
    },

    // Custom border styles
    borderStyles: {
      default: "1px solid var(--mantine-color-gray-3)",
      strong: "2px solid var(--mantine-color-gray-4)",
    },
  },

  // Component specific styles
  components: {
    Button: {
      defaultProps: {
        size: "sm",
        variant: "filled",
      },
      styles: (theme: MantineTheme) => ({
        root: {
          fontWeight: 500,
          transition: "all 150ms cubic-bezier(0.4, 0, 0.2, 1)",
        },
      }),
    },

    Input: {
      defaultProps: {
        size: "sm",
      },
      styles: (theme: MantineTheme) => ({
        input: {
          "&:focus": {
            borderColor: theme.colors.primary[6],
          },
        },
      }),
    },

    Card: {
      styles: (theme: MantineTheme) => ({
        root: {
          padding: theme.spacing.md,
          borderRadius: theme.radius.md,
          boxShadow: theme.shadows.sm,
        },
      }),
    },

    Modal: {
      styles: (theme: MantineTheme) => ({
        header: {
          fontWeight: 600,
        },
        overlay: {
          backgroundColor: "rgba(0, 0, 0, 0.5)",
        },
      }),
    },

    Table: {
      styles: (theme: MantineTheme) => ({
        root: {
          fontSize: theme.fontSizes.sm,
        },
        th: {
          fontWeight: 600,
        },
      }),
    },
  },

  // Breakpoints
  breakpoints: {
    xs: "576px",
    sm: "768px",
    md: "992px",
    lg: "1200px",
    xl: "1400px",
  },

  // Default gradient
  defaultGradient: {
    from: "primary",
    to: "cyan",
    deg: 135,
  },

  // Respect reduced motion
  respectReducedMotion: true,

  // Cursor type
  cursorType: "pointer",
});

// Export color scheme manager utilities
export const getColorSchemeStyles = (colorScheme: "light" | "dark") => {
  return {
    backgroundColor: colorScheme === "dark" ? "#1a1b1e" : "#ffffff",
    color: colorScheme === "dark" ? "#c1c2c5" : "#000000",
  };
};

// Export common style utilities
export const commonStyles = {
  // Elevation styles similar to Material Design
  elevation: {
    low: {
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)",
    },
    medium: {
      boxShadow: "0 3px 6px rgba(0, 0, 0, 0.15), 0 2px 4px rgba(0, 0, 0, 0.12)",
    },
    high: {
      boxShadow:
        "0 10px 20px rgba(0, 0, 0, 0.15), 0 3px 6px rgba(0, 0, 0, 0.10)",
    },
  },

  // Glass morphism effect
  glass: {
    background: "rgba(255, 255, 255, 0.25)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.18)",
  },

  // Gradient text
  gradientText: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
};

// Export theme tokens for use in CSS-in-JS
export const tokens = {
  colors: {
    primary: "#0079DD",
    primaryLight: "#1975ff",
    primaryDark: "#005cb3",
    secondary: "#627d98",
    success: "#00c779",
    warning: "#ffc700",
    danger: "#ff0021",
    gray: {
      50: "#f9fafb",
      100: "#f3f4f6",
      200: "#e5e7eb",
      300: "#d1d5db",
      400: "#9ca3af",
      500: "#6b7280",
      600: "#4b5563",
      700: "#374151",
      800: "#1f2937",
      900: "#111827",
    },
  },

  animation: {
    fast: "150ms",
    normal: "300ms",
    slow: "500ms",
  },

  zIndex: {
    dropdown: 1000,
    sticky: 1100,
    modal: 1300,
    popover: 1400,
    tooltip: 1500,
  },
};
