"use client";

import { IconBaseProps, IconType } from "react-icons";
import * as ReactIcons from "react-icons/fa6";

import { cn } from "@/utils";

export type IconKeys =
  | "linkedin"
  | "mail"
  | "github"
  | "download"
  | "graduation-cap"
  | "school"
  | "pin"
  | "arrow-left"
  | "arrow-right"
  | "link"
  | "bars"
  | "close"
  | "send"
  | "play"
  | "arrow-up-right";

const iconNames: Record<IconKeys, string> = {
  linkedin: "FaLinkedin",
  mail: "FaEnvelope",
  github: "FaGithub",
  download: "FaDownload",
  "graduation-cap": "FaGraduationCap",
  school: "FaSchool",
  pin: "FaMapPin",
  "arrow-left": "FaCaretLeft",
  "arrow-right": "FaCaretRight",
  link: "FaLink",
  bars: "FaBars",
  close: "FaXmark",
  send: "FaPaperPlane",
  play: "FaPlay",
  "arrow-up-right": "FaArrowUpRightFromSquare",
};

interface IconProps extends IconBaseProps {
  name: IconKeys;
}

export function Icon({ name, className, ...rest }: IconProps) {
  // @ts-ignore
  const Component = ReactIcons[iconNames[name]] as IconType;

  return (
    <Component
      aria-hidden="true"
      focusable="false"
      {...rest}
      className={cn("h-6 w-6 shrink-0", className)}
    />
  );
}
