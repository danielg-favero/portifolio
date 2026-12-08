"use client";

import { useEffect, useState } from "react";

import { VisuallyHidden } from "@/components";
import { MultiTypewritter } from "@/components/MultiTypewritter";
import { usePrefersReducedMotion } from "@/hooks";

interface DescriptionTypewritterProps {
  descriptions: string;
}

const textStyles =
  "font-light text-body text-content-primary text-center lg:text-left";

export const DescriptionTypewritter: React.FC<DescriptionTypewritterProps> = ({
  descriptions,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => setHasMounted(true), []);

  const items = descriptions
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!hasMounted || prefersReducedMotion) {
    return <p className={textStyles}>{items.join(" · ")}</p>;
  }

  return (
    <p className={`${textStyles} min-h-[44px]`}>
      <VisuallyHidden>{items.join(", ")}</VisuallyHidden>
      <MultiTypewritter words={items} delay={100} />
    </p>
  );
};
