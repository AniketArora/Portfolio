import { cardImage, ogContentType, ogSize } from "../../../lib/og";
import { experiment } from "../../../lib/lab";

export const alt = experiment.title;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return cardImage("The Lab · Notebook 001", alt, experiment.summary);
}
