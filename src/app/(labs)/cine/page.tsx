import { screenings } from "@/labs/cine/content";
import { Lobby } from "@/labs/cine/lobby";

export default function CinePage() {
  return <Lobby screenings={screenings} />;
}
