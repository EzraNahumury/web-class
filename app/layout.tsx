import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  DM_Sans,
  Caveat,
  Syncopate,
  Krona_One,
} from "next/font/google";
import "./globals.css";
import { BackgroundMusic } from "@/components/BackgroundMusic";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

const syncopate = Syncopate({
  variable: "--font-syncopate",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const kronaOne = Krona_One({
  variable: "--font-krona",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "One Last Chapter — A Collection of Our Memories",
  description:
    "A little space to remember our journey together. Share your reflections, impressions, and messages from our time in PB.",
  openGraph: {
    title: "One Last Chapter",
    description: "A little space to remember our journey together.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${dmSans.variable} ${caveat.variable} ${syncopate.variable} ${kronaOne.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {children}
        <BackgroundMusic />
      </body>
    </html>
  );
}
