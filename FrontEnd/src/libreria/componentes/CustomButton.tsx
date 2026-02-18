import React from "react";

interface CustomButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  color?: "blue" | "red" | "green" | "gray";
  className?: string;
  disabled?: boolean;
  tooltip?: string;
}

const colorVariants: Record<string, string> = {
  blue: "bg-blue-500 hover:bg-blue-700 text-white",
  red: "bg-red-500 hover:bg-red-700 text-white",
  green: "bg-green-500 hover:bg-green-700 text-white",
  gray: "bg-gray-500 hover:bg-gray-700 text-white",
};

const disabledStyles =
  "bg-gray-400 text-white cursor-not-allowed hover:bg-gray-400";

const CustomButton: React.FC<CustomButtonProps> = ({
  onClick,
  children,
  icon,
  color = "blue",
  className = "",
  disabled = false,
  tooltip,
}) => {
  return (
    <div className="relative group inline-block">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`
          flex items-center gap-2 justify-center
          h-10 px-3 rounded-md border text-sm leading-none
          ${disabled ? disabledStyles : colorVariants[color]} 
          ${className}
        `}
      >
        {icon && <span className="flex items-center">{icon}</span>}
        {children}
      </button>

      {/* TOOLTIP */}
      {tooltip && (
        <span
          className="
            absolute left-1/2 -translate-x-1/2 -bottom-6
            px-2 py-1 rounded-md text-xs whitespace-nowrap
            bg-black text-white opacity-0 pointer-events-none
            transition-opacity duration-200
            group-hover:opacity-100
            shadow-md
          "
        >
          {tooltip}
        </span>
      )}
    </div>
  );
};

export default CustomButton;
