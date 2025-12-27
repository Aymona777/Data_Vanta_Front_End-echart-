"use client";
import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  full?: boolean;
  variant?: "primary" | "ghost";
};

export const Button = React.forwardRef<HTMLButtonElement, Props>(
  ({ full, variant = "primary", style, disabled, ...rest }, ref) => {
    const base: React.CSSProperties = {
      width: full ? "100%" : undefined,
      height: 48,
      borderRadius: 999,
      border: "1px solid #e6e6e6",
      background: variant === "primary" ? "#C3FF13" : "transparent",
      color: variant === "primary" ? "#000" : "#111",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 800,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.6 : 1,
      transition: "transform .06s ease, opacity .2s ease",
      boxShadow:
        variant === "primary" ? "0 8px 24px rgba(195,255,19,.3)" : "none",
    };
    return (
      <button
        ref={ref}
        style={{ ...base, ...style }}
        onMouseDown={(e) =>
          (e.currentTarget.style.transform = "translateY(1px)")
        }
        onMouseUp={(e) => (e.currentTarget.style.transform = "translateY(0)")}
        {...rest}
      />
    );
  }
);
Button.displayName = "Button";
