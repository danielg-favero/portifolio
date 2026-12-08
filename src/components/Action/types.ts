import type { LinkField } from "@prismicio/client";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

export type ActionVariant = "primary" | "hexagon" | "icon" | "slider" | "nav";

interface ActionCommonProps {
  variant?: ActionVariant;
  className?: string;
  children?: ReactNode;
  label?: string;
  external?: boolean;
}

export interface ActionLinkProps
  extends ActionCommonProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className"> {
  field?: LinkField;
  href?: string;
}

export interface ActionButtonProps
  extends ActionCommonProps,
    Omit<
      ButtonHTMLAttributes<HTMLButtonElement>,
      "children" | "className" | "type"
    > {
  field?: undefined;
  href?: undefined;
}

export type ActionProps = ActionLinkProps | ActionButtonProps;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

export type ActionWrapperProps = DistributiveOmit<ActionProps, "variant">;
