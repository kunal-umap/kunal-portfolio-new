import type { ReactNode } from "react";
import { resume } from "../data/resume";

interface Props {
  className?: string;
  children: ReactNode;
  /** Accessible name when the visible content is just an icon. */
  label?: string;
  onClick?: () => void;
}

/** Download link for the résumé PDF. Renders nothing until a PDF exists in src/assets/resume/. */
export function ResumeLink({ className, children, label, onClick }: Props) {
  if (!resume) return null;
  return (
    <a href={resume.url} download={resume.fileName} type="application/pdf" aria-label={label} title={label} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
