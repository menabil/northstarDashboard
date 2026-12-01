import React from "react";
import { cn } from "@/lib/utils";

export const buttonStyles =
  "ui-button-primary inline-flex items-center justify-center rounded-lg px-4 py-2 font-medium transition active:scale-95";

export const Button = ({ children, className = "", type = "button", ...props }) => {
  return (
    <button type={type} className={cn(buttonStyles, className)} {...props}>
      {children}
    </button>
  );
};
