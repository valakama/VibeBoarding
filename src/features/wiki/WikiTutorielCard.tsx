import { WikiTutorielCardView } from "./WikiTutorielCardView";
import { getWikiReferencePages } from "./queries";

export async function WikiTutorielCard() {
  const referencePages = await getWikiReferencePages();

  return <WikiTutorielCardView referencePages={referencePages} />;
}
