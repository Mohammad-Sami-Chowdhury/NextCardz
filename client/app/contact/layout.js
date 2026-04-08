export const metadata = {
  metadataBase: new URL("https://www.nextcardz.com"),
  title: {
    default: "NextCardz - Smart NFC Business Cards",
    template: "Contact | NextCardz",
  },
  description:
    "Share your contact details instantly with NextCardz NFC business cards. The smart way to network in Bangladesh.",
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

export default function ContactLayout({ children }) {
  return <>{children}</>;
}