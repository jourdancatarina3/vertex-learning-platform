import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SanityLive } from "@/lib/sanity/live";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: {
    default: "Vertex",
    template: "%s · Vertex",
  },
  description: "Vertex learning platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans text-neutral-900">
        <ClerkProvider appearance={{ cssLayerName: "clerk" }}>{children}</ClerkProvider>
        <SanityLive includeDrafts={false} />
      </body>
    </html>
  );
}
