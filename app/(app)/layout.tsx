import GlassTabBar from "../../components/GlassTabBar";

export default function AppGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative h-dvh min-h-0 w-full overflow-hidden">
      <main className="h-full min-h-0 w-full overflow-hidden pb-[calc(72px+env(safe-area-inset-bottom)+24px)]">
        {children}
      </main>
      <GlassTabBar />
    </div>
  );
}
