import type { Metadata } from "next";
import "./globals.css";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://themanospherehq.com"),

  title: {
    default: "The Manosphere | Men. Purpose. Culture. Reality.",
    template: "%s | The Manosphere",
  },

  description:
    "A men's media and research platform focused on development, relationships, fatherhood, health, money, sports, culture, policy, and the issues shaping men's lives.",

  applicationName: "The Manosphere",

  keywords: [
    "men",
    "men's development",
    "fatherhood",
    "relationships",
    "men's health",
    "money",
    "career",
    "sports",
    "culture",
    "policy",
    "research",
    "The Manosphere",
  ],

  authors: [
    {
      name: "The Manosphere",
    },
  ],

  creator: "The Manosphere",
  publisher: "The Manosphere",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "The Manosphere",
    title: "The Manosphere | Men. Purpose. Culture. Reality.",
    description:
      "A men's media and research platform focused on development, relationships, fatherhood, health, money, sports, culture, policy, and the issues shaping men's lives.",
  },

  twitter: {
    card: "summary_large_image",
    title: "The Manosphere | Men. Purpose. Culture. Reality.",
    description:
      "A men's media and research platform focused on development, relationships, fatherhood, health, money, sports, culture, policy, and the issues shaping men's lives.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}