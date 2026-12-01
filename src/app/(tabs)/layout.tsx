import { BottomNav } from "@/components/nav/BottomNav";

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-dvh w-full justify-center overflow-hidden bg-background">
      <div className="relative flex h-dvh w-full max-w-[460px] flex-col overflow-hidden bg-cream-soft">
        <main className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth pb-24">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
