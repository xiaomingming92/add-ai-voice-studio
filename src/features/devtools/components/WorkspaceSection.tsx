import type { ReactNode } from "react";
import {
  Button,
  Disclosure,
  DisclosurePanel,
  Heading,
} from "react-aria-components";

interface WorkspaceSectionProps {
  id: string;
  title: string;
  meta?: string;
  level?: 1 | 2 | 3 | 4;
  className?: string;
  lastSibling?: boolean;
  children: ReactNode;
}

export function WorkspaceSection({
  id,
  title,
  meta,
  level = 2,
  className = "",
  lastSibling = false,
  children,
}: WorkspaceSectionProps) {
  return (
    <Disclosure
      id={id}
      className={`dev-section workspace-section ${className}`.trim()}
      data-depth={level}
      data-last-sibling={lastSibling ? "true" : "false"}
    >
      <Heading
        level={level}
        className="section-heading workspace-section-heading"
        data-level={level}
      >
        <Button slot="trigger" className="workspace-section-trigger">
          <b>{title}</b>
          <span>{meta}</span>
          <i aria-hidden="true" />
        </Button>
      </Heading>
      <DisclosurePanel className="workspace-section-panel">
        {children}
      </DisclosurePanel>
    </Disclosure>
  );
}
