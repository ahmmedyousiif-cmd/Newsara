import { UnitJourneyView } from "@/components/journey/UnitJourneyView";
import { UNITS } from "@/lib/curriculum";

export default function ProgressPage() {
  return <UnitJourneyView unit={UNITS[0]!} />;
}
