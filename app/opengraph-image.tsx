import { cardImage, ogContentType, ogSize } from "../lib/og";
import { homeTitle, locality, siteName } from "../lib/site";

export const alt = homeTitle;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return cardImage(`Senior Data Scientist, ${locality}`, siteName, "AI products, financial forecasting and interactive race analytics.");
}
