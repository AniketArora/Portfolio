import { cardImage, ogContentType, ogSize } from "../../lib/og";
import { siteName } from "../../lib/site";

export const alt = "Projects by " + siteName;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return cardImage(siteName, "Projects", "Race strategy, AI fitness tools and enterprise data science.");
}
