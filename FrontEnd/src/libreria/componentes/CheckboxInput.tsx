import React from "react";

interface CheckboxInputProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const CheckboxInput: React.FC<CheckboxInputProps> = ({
  checked,
  onChange,
  label = "",
  disabled = false,
  className = "",
}) => {
  return (
    <label
      className={`
        inline-flex items-center space-x-2 cursor-pointer select-none
        ${disabled ? "opacity-60 cursor-not-allowed" : ""}
        ${className}
      `}
    >
      {label && <span className="text-gray-700">{label}</span>}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className={`
          w-4 h-4 rounded border-gray-400
          text-blue-600 focus:ring-blue-500 focus:ring-1
          disabled:bg-gray-100
        `}
      />
    </label>
  );
};

export default CheckboxInput;
