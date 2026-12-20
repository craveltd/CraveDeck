import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";

type CraveThemeProviderProps = {
  children: ReactNode;
};

export function CraveThemeProvider({
  children,
}: CraveThemeProviderProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}