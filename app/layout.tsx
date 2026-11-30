import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./call-screen.css";
import FirebaseAnalytics from "./components/FirebaseAnalytics";
import ThemeController from "./components/ThemeController";

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#111111",
};

export const metadata: Metadata = {
  title: "Clyrion AI — Your AI Workspace",
  description: "One intelligent workspace for AI models, conversations and connected tools.",
  applicationName: "Clyrion",
  metadataBase: new URL("https://clyrion.ai"),
  icons: { icon: "/clyrion-mark-red.svg" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Clyrion" },
  openGraph: { title: "Clyrion AI — Your AI Workspace", description: "One intelligent workspace for AI models, conversations and connected tools.", url: "https://clyrion.ai", siteName: "Clyrion", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body className="bg-[#F5EFE4] text-[#30271F]">
      <ThemeController />
      <FirebaseAnalytics />
      {children}
    </body>
  </html>;
}
