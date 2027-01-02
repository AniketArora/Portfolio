import LabFeature from "../components/LabFeature";
import { labDescription } from "../../lib/lab";
import { siteName, twitterHandle } from "../../lib/site";

const title = "The Lab";
const description = labDescription;
export const metadata = {
  title, description,
  alternates: { canonical: "/lab" },
  openGraph: { title, description, siteName, url: "/lab", type: "website" },
  twitter: { title, description, card: "summary_large_image", creator: twitterHandle },
};

export default function Lab() {
  return (
    <div className="c-lab">
      <h1>The Lab<span>.</span></h1>
      <p>{description}</p>
      <h2>Research notebooks</h2>
      <LabFeature />
    </div>
  );
}
