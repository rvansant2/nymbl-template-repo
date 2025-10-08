import { themeQuartz } from "ag-grid-community";

// Build themes at https://www.ag-grid.com/theme-builder/

// Light theme for ag-grid
export const lightTheme = themeQuartz.withParams({
  accentColor: "#0079DD",
  backgroundColor: "#FFFFFF",
  cellHorizontalPaddingScale: 1,
  columnBorder: true,
  fontFamily: {
    googleFont: "Inter",
  },
  fontSize: 12,
  foregroundColor: "#000000",
  headerBackgroundColor: "#F5F5F5",
  iconSize: 12,
  oddRowBackgroundColor: "#F9F9F9",
  rowBorder: true,
  spacing: 4,
});

// Dark theme for ag-grid
export const darkTheme = themeQuartz.withParams({
  accentColor: "#4DABF7",
  backgroundColor: "#25262B",
  browserColorScheme: "dark",
  cellHorizontalPaddingScale: 1,
  columnBorder: true,
  fontFamily: {
    googleFont: "Inter",
  },
  fontSize: 12,
  foregroundColor: "#C1C2C5",
  headerBackgroundColor: "#1A1B1E",
  iconSize: 12,
  oddRowBackgroundColor: "#2C2E33",
  rowBorder: true,
  spacing: 4,
});
