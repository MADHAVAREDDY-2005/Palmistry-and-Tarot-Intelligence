import { Geist, Geist_Mono } from "next/font/google";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Palmistry & Tarot Intelligence Platform",
  description:
    "AI-powered spiritual intelligence platform — palm image analysis, tarot card readings, and personalized spiritual insights for personality, relationships, career, and growth.",
  keywords: [
    "palmistry",
    "tarot reading",
    "AI spiritual insights",
    "palm analysis",
    "tarot cards",
    "spiritual guidance",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleOAuthProvider
          clientId={
            process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "dummy-client-id"
          }
        >
          {children}
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
