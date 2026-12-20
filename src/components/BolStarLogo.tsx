import React from "react";

interface BolStarLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BolStarLogoProps["size"]>, string> = {
  sm: "h-7 w-auto",
  md: "h-9 w-auto",
  lg: "h-11 sm:h-12 w-auto",
};

export const BolStarLogo: React.FC<BolStarLogoProps> = ({ size = "md", className = "" }) => {
  return (
    <img
      src="/bolstar-logo.svg"
      alt="BolStar"
      className={`select-none object-contain ${SIZE_CLASSES[size]} ${className}`}
      draggable={false}
    />
  );
};

export default BolStarLogo;
