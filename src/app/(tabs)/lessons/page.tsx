import { UnitJourneyView } from "@/components/journey/UnitJourneyView";
import { UNITS } from "@/lib/curriculum";

export default function LessonsPage() {
  return <UnitJourneyView unit={UNITS[0]!} />;
}
