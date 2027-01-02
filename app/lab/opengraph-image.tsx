import { cardImage, ogContentType, ogSize } from "../../lib/og";
import { siteName } from "../../lib/site";

export const alt = "The Lab";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return cardImage(siteName, alt, "Data science and AI experiments with inline Python code.");
}
