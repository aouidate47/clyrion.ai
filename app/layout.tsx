import type { Metadata, Viewport } from "next";
import "./globals.css";
import FirebaseAnalytics from "./components/FirebaseAnalytics";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5EFE4" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export const metadata: Metadata = {
  title: "Clyrion AI — Your AI Workspace",
  description: "One intelligent workspace for AI models, conversations and connected tools.",
  applicationName: "Clyrion",
  metadataBase: new URL("https://clyrion.ai"),
  icons: { icon: "/clyrion-mark-red.svg" },
  openGraph: { title: "Clyrion AI — Your AI Workspace", description: "One intelligent workspace for AI models, conversations and connected tools.", url: "https://clyrion.ai", siteName: "Clyrion", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body>
      <FirebaseAnalytics />
      {children}
    </body>
  </html>;
}
