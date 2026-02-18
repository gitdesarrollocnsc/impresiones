import React, { useRef, useEffect } from "react";

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "password" | "email" | "number";
  disabled?: boolean;
  className?: string;
  allowedChars?: RegExp | string;

  // Opcionales
  min?: number;
  max?: number;
  maxLength?: number;
  multiline?: boolean;
}

const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  placeholder = "Escribe aquí...",
  type = "text",
  disabled = false,
  className = "",
  allowedChars,
  min,
  max,
  maxLength,
  multiline,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (multiline && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        textareaRef.current.scrollHeight + "px";
    }
  }, [value, multiline]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value;

    // allowedChars
    if (allowedChars) {
      const regex =
        allowedChars instanceof RegExp
          ? allowedChars
          : new RegExp(`^[${allowedChars}]*$`);

      newValue = newValue
        .split("")
        .filter((c) => regex.test(c))
        .join("");
    }

    //LÍMITE DE LONGITUD (TEXTO)
    if (type !== "number" && maxLength !== undefined) {
      if (newValue.length > maxLength) {
        newValue = newValue.slice(0, maxLength);
      }
    }

    //VALIDACIÓN NUMÉRICA SOLO SI ES number
    if (type === "number") {
      if (newValue === "") {
        onChange(newValue);
        return;
      }

      if (/^0\d+/.test(newValue)) return;

      const numericValue = Number(newValue);
      if (isNaN(numericValue)) return;
      if (min !== undefined && numericValue < min) return;
      if (max !== undefined && numericValue > max) return;
    }

    onChange(newValue);
  };

  const commonClasses = `
  w-full rounded-md border
  border-gray-400
  focus:border-blue-500
  focus:ring-1 focus:ring-blue-500
  px-3 py-2
  text-gray-900 bg-white
  placeholder-gray-500
  outline-none
  transition-colors
  disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
  resize-none
  ${className}
`;

  if (multiline) {
    return (
      <textarea
        ref={textareaRef}
        value={value}
        rows={3}
        maxLength={maxLength}
        onChange={(e) => handleChange(e as any)}
        placeholder={placeholder}
        disabled={disabled}
        className={`
        w-full rounded-md border
        border-gray-400
        focus:border-blue-500
        focus:ring-1 focus:ring-blue-500
        px-3 py-2
        text-gray-900 bg-white
        placeholder-gray-500
        outline-none
        transition-colors
        disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed

        resize-none
        overflow-y-auto
        leading-6
        max-h-[4.5rem]

        ${className}
      `}
      />
    );
  }

  return (
    <input
      type={type}
      value={value}
      maxLength={type !== "number" ? maxLength : undefined}
      onChange={handleChange}
      placeholder={placeholder}
      disabled={disabled}
      className={commonClasses}
    />
  );
};

export default TextInput;
