import type { ActionButtonProps } from "../Action/types";

export interface ISliderButtonProps extends Omit<ActionButtonProps, "variant"> {
  label: string;
}
