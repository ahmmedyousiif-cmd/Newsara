import { Suspense } from "react";
import { notFound } from "next/navigation";
import { UnitLessons } from "@/components/academic/UnitLessons";
import { ACADEMIC_GRADES, getUnit } from "@/lib/academicCatalog";

type UnitPageProps = {
  params: Promise<{ unitId: string }>;
};

export function generateStaticParams() {
  const ids = ACADEMIC_GRADES.flatMap((grade) => grade.units.map((unit) => unit.id));
  return [...ids, "1"].map((unitId) => ({ unitId }));
}

async function UnitContent({ params }: UnitPageProps) {
  const { unitId } = await params;
  const found = getUnit(unitId);
  if (!found) notFound();
  return <UnitLessons unit={found.unit} />;
}

export default function UnitPage({ params }: UnitPageProps) {
  return (
    <Suspense
      fallback={
        <div dir="rtl" className="py-16 text-center text-sm font-bold text-muted">
          جاري التحميل
        </div>
      }
    >
      <UnitContent params={params} />
    </Suspense>
  );
}
