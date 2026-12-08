"use client";

import React, { forwardRef } from "react";
import { isFilled, LinkField } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";

import { Icon } from "../Icon";
import { useUiLabels } from "../UiLabelsProvider";
import { VisuallyHidden } from "../VisuallyHidden";

import { actionStyles, hexagonShapeStyles } from "./styles";
import type { ActionButtonProps, ActionLinkProps, ActionProps } from "./types";

export type {
  ActionButtonProps,
  ActionLinkProps,
  ActionProps,
  ActionVariant,
  ActionWrapperProps,
} from "./types";
export { actionStyles } from "./styles";

const isExternalField = (field?: LinkField) =>
  !!field &&
  (field.link_type === "Media" ||
    ("target" in field && field.target === "_blank") ||
    (field.link_type === "Web" &&
      "url" in field &&
      !!field.url &&
      !field.url.startsWith("#")));

const isExternalHref = (href?: string) => !!href && /^https?:\/\//.test(href);

const isLinkProps = (props: ActionProps): props is ActionLinkProps =>
  props.field !== undefined || props.href !== undefined;

export const Action = forwardRef<HTMLElement, ActionProps>(
  function Action(props, ref) {
    const { labels } = useUiLabels();
    const {
      variant = "primary",
      className,
      children,
      label,
      external: externalProp,
      ...rest
    } = props;

    const classes = actionStyles({ variant, className });

    const content = (external: boolean) => {
      const inner = (
        <>
          {children}
          {external && !label && (
            <>
              {(variant === "primary" || variant === "nav") && (
                <Icon name="arrow-up-right" className="h-3 w-3" />
              )}
              <VisuallyHidden> {labels.opens_in_new_tab}</VisuallyHidden>
            </>
          )}
        </>
      );

      return variant === "hexagon" ? (
        <span className={hexagonShapeStyles}>{inner}</span>
      ) : (
        inner
      );
    };

    const accessibleName = (external: boolean) =>
      label
        ? external && labels.opens_in_new_tab
          ? `${label} ${labels.opens_in_new_tab}`
          : label
        : undefined;

    if (isLinkProps(props)) {
      const { field, href, target, rel, ...anchorRest } = rest as Omit<
        ActionLinkProps,
        "variant" | "className" | "children" | "label" | "external"
      >;

      if (field && !href && !isFilled.link(field)) return null;

      const external =
        externalProp ??
        (target === "_blank" || isExternalField(field) || isExternalHref(href));

      const linkProps = {
        ...anchorRest,
        ref: ref as React.Ref<HTMLAnchorElement>,
        className: classes,
        "aria-label": accessibleName(external),
        target: external ? "_blank" : target === "_blank" ? undefined : target,
        rel: external ? "noopener noreferrer" : rel,
      };

      return field ? (
        <PrismicNextLink field={field} {...linkProps}>
          {content(external)}
        </PrismicNextLink>
      ) : (
        <PrismicNextLink href={href as string} {...linkProps}>
          {content(external)}
        </PrismicNextLink>
      );
    }

    const { field: _field, href: _href, ...buttonRest } = rest as Omit<
      ActionButtonProps,
      "variant" | "className" | "children" | "label" | "external"
    >;

    return (
      <button
        {...buttonRest}
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        className={classes}
        aria-label={accessibleName(false)}
      >
        {content(false)}
      </button>
    );
  }
);
