import { pickRandomLetter } from "@/features/letter";
import { Desktop } from "./_components/Desktop";

export const dynamic = "force-dynamic";

export default function Home() {
  const previousLetter = pickRandomLetter();

  const serializableLetter = {
    ...previousLetter,
    createdAt: previousLetter.createdAt,
  };

  return <Desktop previousLetter={serializableLetter} />;
}
