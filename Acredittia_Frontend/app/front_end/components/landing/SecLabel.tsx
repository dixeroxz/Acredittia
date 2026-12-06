import type { ReactNode } from "react";

export default function SecLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`mb-2.5 block text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[#3D62F5] ${className}`}
    >
      {children}
    </span>
  );
}
