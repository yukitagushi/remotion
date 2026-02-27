export const COLORS = {
  primary: "#2563EB",
  secondary: "#10B981",
  accent: "#F59E0B",
  dark: "#1E293B",
  light: "#F8FAFC",
  white: "#FFFFFF",
  textPrimary: "#1E293B",
  textSecondary: "#64748B",
} as const;

export const GRADIENTS: Record<string, string> = {
  "gradient-blue-green": "linear-gradient(135deg, #2563EB, #10B981)",
  "gradient-green-light": "linear-gradient(135deg, #10B981, #A7F3D0)",
  "gradient-blue-dark": "linear-gradient(135deg, #1E3A5F, #2563EB)",
  "corporate-blue": "linear-gradient(180deg, #1E3A8A, #2563EB, #3B82F6)",
  "white-clean": "linear-gradient(180deg, #FFFFFF, #F0F4F8)",
  "light-gray": "linear-gradient(180deg, #F1F5F9, #E2E8F0)",
  "electric-studio": "linear-gradient(135deg, #0a0a0a, #111111)",
  "electric-studio-accent": "linear-gradient(135deg, #0a0a0a 0%, #0d1030 50%, #0a0a0a 100%)",
};

export function resolveBackground(bgName: string | undefined): string | null {
  if (!bgName) return null;
  return GRADIENTS[bgName] ?? null;
}
