import type { ReactNode } from "react";
import PageShell from "../components/PageShell";
import "../../css/lab.css";

export default function LabLayout({ children }: { children: ReactNode }) {
  return <PageShell lab>{children}</PageShell>;
}
