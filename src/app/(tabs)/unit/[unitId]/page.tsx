import { Suspense } from "react";
import { notFound } from "next/navigation";
import { UnitJourneyView } from "@/components/journey/UnitJourneyView";
import { UNITS, getUnitByNumber } from "@/lib/curriculum";

type UnitPageProps = {
  params: Promise<{ unitId: string }>;
};

export function generateStaticParams() {
  return UNITS.map((unit) => ({ unitId: String(unit.number) }));
}

async function UnitContent({ params }: UnitPageProps) {
  const { unitId } = await params;
  const unitNumber = Number(unitId);
  if (!Number.isInteger(unitNumber)) notFound();

  const unit = getUnitByNumber(unitNumber);
  if (!unit) notFound();

  return <UnitJourneyView unit={unit} />;
}

export default function UnitPage({ params }: UnitPageProps) {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="py-16 text-center text-sm font-semibold text-[#6F6887] dark:text-[#9CA3BD]"
        >
          جاري تحميل الوحدة…
        </div>
      }
    >
      <UnitContent params={params} />
    </Suspense>
  );
}
