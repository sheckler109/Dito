import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { TasksProvider } from "@/components/TasksProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DITO · Organización y finanzas",
  description: "Tu hub personal de organización y finanzas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Nav />
        <TasksProvider>{children}</TasksProvider>
      </body>
    </html>
  );
}
