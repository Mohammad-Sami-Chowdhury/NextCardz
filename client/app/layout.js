import { Outfit, Playfair_Display } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "../src/context/authContext";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-chirka",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://www.nextcardz.com"),
  title: {
    default: "NextCardz - Smart NFC Business Cards",
    template: "%s | NextCardz",
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.png", sizes: "54x66", type: "image/png" },
      {
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  description:
    "Share your contact details instantly with NextCardz NFC business cards. The smart way to network in Bangladesh.",
  verification: {
    google: "G0j9y3vrTYgrdaQHAToy5oLvN3JEUihUWSyTnfpymbc",
  },
  keywords: [
    "NFC card",
    "Business card",
    "Digital card",
    "Networking",
    "Smart card Bangladesh",
  ],
  openGraph: {
    title: "NextCardz - Smart NFC Business Cards",
    description:
      "Share your contact details instantly with NextCardz NFC business cards.",
    url: "https://www.nextcardz.com",
    siteName: "NextCardz",
    images: [
      {
        url: "/og-image.png",
        width: 289,
        height: 67,
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${playfair.variable}`}
      suppressHydrationWarning={true}
    >
      <body
        className="bg-black text-white antialiased"
        suppressHydrationWarning={true}
      >
        <AuthProvider>
          <Toaster
            position="top-center"
            reverseOrder={false}
            gutter={8}
            toastOptions={{
              className: "",
              style: {
                background: "#1A1A1A",
                color: "#fff",
                border: "1px solid #333",
                padding: "16px",
                borderRadius: "12px",
                fontSize: "14px",
              },
              success: {
                style: {
                  background: "#1A1A1A",
                  border: "1px solid #22c55e",
                  color: "#fff",
                },
                iconTheme: {
                  primary: "#22c55e",
                  secondary: "#FFFAEE",
                },
              },
              error: {
                style: {
                  background: "#1A1A1A",
                  border: "1px solid #ef4444",
                  color: "#fff",
                },
                iconTheme: {
                  primary: "#ef4444",
                  secondary: "#FFFAEE",
                },
              },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
