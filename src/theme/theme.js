import { DarkTheme } from "@react-navigation/native";

export const COLORS = {
  background: "#181C24",
  surface: "#242A36",
  border: "#384152",
  accent: "#2563EB",
  text: "#F8FAFC",
  textMuted: "#94A3B8",
};

export const GymBudTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: COLORS.accent,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
  },
};
