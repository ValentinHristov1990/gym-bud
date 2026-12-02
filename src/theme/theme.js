import { DarkTheme } from "@react-navigation/native";

export const COLORS = {
  background: "#181C24",
  surface: "#242A36",
  border: "#384152",
  accent: "#2563EB",
  text: "#F8FAFC",
  textMuted: "#94A3B8",
  success: "#22C55E",
  completedSurface: "#1D222C",
  completedText: "#64748B",
  flashOverlay: "rgba(248, 250, 252, 0.22)",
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

export const WORKOUT_LIST_STYLES = {
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  cardCompleted: {
    backgroundColor: COLORS.completedSurface,
    borderColor: "#2B3342",
    opacity: 0.78,
  },
  cardSelectable: {
    borderColor: COLORS.accent,
  },
  cardPressed: {
    opacity: 0.82,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  cardMain: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  cardTitleCompleted: {
    color: COLORS.completedText,
    textDecorationLine: "line-through",
  },
  cardMeta: {
    fontSize: 13,
    color: COLORS.accent,
    marginTop: 3,
    fontWeight: "500",
  },
  cardMetaCompleted: {
    color: COLORS.completedText,
  },
  cardFocus: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  cardFocusCompleted: {
    color: COLORS.completedText,
  },
  completeButton: {
    backgroundColor: "rgba(34, 197, 94, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(34, 197, 94, 0.45)",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  completeButtonText: {
    color: "#86EFAC",
    fontSize: 12,
    fontWeight: "600",
  },
  undoButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  undoButtonText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 22,
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.text,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textMuted,
  },
  viewMoreButton: {
    marginTop: 10,
    alignSelf: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9,
  },
  viewMoreText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "600",
  },
  sectionEmptyText: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 14,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  cardMain: {
    flex: 1,
  },
  cardActionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  deleteMiniButton: {
    backgroundColor: "rgba(220, 38, 38, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.42)",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
  },
  deleteMiniButtonText: {
    color: "#FCA5A5",
    fontSize: 12,
    fontWeight: "600",
  },
  borderFlashOverlay: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(248, 250, 252, 0.85)",
  },
};
