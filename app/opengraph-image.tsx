import { cardImage, ogContentType, ogSize } from "../lib/og";
import { homeDescription, homeTitle, locality } from "../lib/site";

export const alt = homeTitle;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return cardImage(`Senior Data Scientist, ${locality}`, "Aniket Arora", homeDescription);
}
