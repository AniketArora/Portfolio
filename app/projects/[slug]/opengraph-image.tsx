import { getProject } from "../../../lib/projects";
import { cardImage, ogContentType, ogSize } from "../../../lib/og";
import { siteName } from "../../../lib/site";

export const size = ogSize;
export const contentType = ogContentType;

export async function generateImageMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);

  return [
    {
      id: "card",
      alt: project ? project.title : siteName,
      size: ogSize,
      contentType: ogContentType
    }
  ];
}

export default async function Image({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  const title = project?.title ?? siteName;
  const line = project?.summary ?? "";

  return cardImage(siteName, title, line);
}
