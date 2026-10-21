import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
export function Select(props: ComponentProps<"select">) {
  return (
    <span className="select-control">
      <select {...props} />
      <ChevronDown size={15} aria-hidden="true" />
    </span>
  );
}
