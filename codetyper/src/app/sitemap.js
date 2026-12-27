import { SITE_URL } from "@/lib/constants";
import { INSTRUCTION_CARDS } from "@/data/instructions";

export default function sitemap() {
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/practice/terminal`, priority: 0.8 },
    ...INSTRUCTION_CARDS.map(({ id }) => ({ url: `${SITE_URL}/instrucciones/${id}`, priority: 0.5 })),
  ];
}
