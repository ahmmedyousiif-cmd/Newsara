import { BottomNav } from "@/components/nav/BottomNav";

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-dvh w-full justify-center overflow-hidden bg-gradient-to-b from-[#ECE0F9] via-[#FAF0E8] to-[#F9EAE0]">
      <div className="relative flex h-dvh w-full max-w-[460px] flex-col overflow-hidden bg-gradient-to-b from-[#F4EBFC] via-[#FFF7EE] to-[#FCEEE3] shadow-[0_0_50px_rgba(59,23,110,0.09)]">
        <main className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth pb-24">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
