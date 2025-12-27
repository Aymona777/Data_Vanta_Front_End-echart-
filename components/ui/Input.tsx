"use client";
import { useId } from "react";
import styles from "@/app/(auth)/auth.module.css";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  mode?: "dark" | "light";
};

export function Input({ label, error, mode = "dark", ...rest }: Props) {
  const id = useId();
  const base = mode === "light" ? styles.lightInput : "";

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <label htmlFor={id} style={{ fontSize: 14 }}>
        {label}
      </label>
      <input id={id} className={base} {...rest} />
      {error && <small style={{ color: "#ff6b6b" }}>{error}</small>}
    </div>
  );
}
