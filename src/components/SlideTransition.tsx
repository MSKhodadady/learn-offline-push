import { Slide } from "@mui/material";
import { TransitionProps } from "@mui/material/transitions";
import { ReactElement, Ref } from "react";

export function SlideUpTransition(
  props: TransitionProps & {
    children: ReactElement;
    ref: Ref<unknown>;
  }
) {
  const { ref, ...rest } = props;
  return <Slide direction="up" ref={ref} {...rest} />;
}
