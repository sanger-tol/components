/*
SPDX-FileCopyrightText: 2025 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp, SizeProp } from "@fortawesome/fontawesome-svg-core";
import type { Ref } from "react";
import { HoverOverlay } from "./HoverOverlay";
import { getSvgIconStyle } from "./utils";


export interface PIcon {
  /** FontAwesome icon name. */
  icon?: string;
  /** SVG asset URL to render instead of a FontAwesome icon. */
  svg?: string;
  /** Icon size (2xs, xs, sm, lg, xl, 2xl, or nx where 1 <= n <= 10). */
  size?: string;
  /** CSS colour expression. */
  colour?: string;
  /** FontAwesome style, such as `solid`, `regular`, or `brands`. */
  config?: string;
  /** Class name added to this icon. */
  className?: string;
  /** Click handler; renders the icon as a button when provided. */
  onClick?: () => void;
  /** Whether the clickable icon is disabled. */
  disabled?: boolean;
  /** Accessible name for a clickable icon; defaults to its tooltip or icon name. */
  "aria-label"?: string;
  /** Ref to the native button rendered when `onClick` is provided. */
  buttonRef?: Ref<HTMLButtonElement>;
  /** Controls the expanded state of the native button. */
  "aria-expanded"?: boolean;
  /** ID of the element controlled by the native button. */
  "aria-controls"?: string;
  /** Tooltip shown when hovering over the icon. */
  tooltip?: string;
  /** Test ID for Playwright. */
  testid?: string;
}

/**
 * @autodoc
 * 
 * Displays either a FontAwesome icon or an SVG asset URL.
 * Accepts additional options such as config and colour.
 * Renders a native button when an onClick handler is provided.
 */
export function Icon(props: PIcon) {
  const {
    icon,
    svg,
    size,
    colour,
    config = "solid",
    className,
    onClick,
    tooltip,
    testid,
    disabled,
    buttonRef,
    "aria-label": ariaLabel,
    "aria-expanded": ariaExpanded,
    "aria-controls": ariaControls,
  } = props;

  const prefix = config === "brands" ? "fab" : config === "regular" ? "far" : "fas";
  const IconContents = svg ? (
    <span
      className="tol-icon-svg"
      aria-hidden="true"
      style={getSvgIconStyle(svg, size, colour)}
    />
  ) : icon ? (
    <FontAwesomeIcon
      icon={[prefix, icon] as IconProp}
      size={size as SizeProp}
      color={colour}
    />
  ) : null;

  const contents = tooltip ? (
    <HoverOverlay contents={tooltip}>
      {IconContents}
    </HoverOverlay>
  ) : IconContents;
  const iconClassName = "tol-icon" + (className ? ` ${className}` : "");

  if (onClick) {
    return (
      <button
        type="button"
        className={iconClassName}
        onClick={onClick}
        ref={buttonRef}
        disabled={disabled}
        aria-label={ariaLabel ?? tooltip ?? icon ?? "Icon"}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
        data-testid={testid}
      >
        {contents}
      </button>
    );
  }

  return (
    <span className={iconClassName} data-testid={testid}>
      {contents}
    </span>
  );
}
