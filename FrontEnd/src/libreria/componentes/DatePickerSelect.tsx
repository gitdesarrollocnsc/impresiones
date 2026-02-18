import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { es } from "date-fns/locale";
import { Calendar } from "lucide-react";
import "../css/DatePicker.css";
import ReactDOM from "react-dom";

interface DatePickerSelectProps {
  value?: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  minDate?: Date | null;
  maxDate?: Date | null;
}

const DatePickerSelect: React.FC<DatePickerSelectProps> = ({
  value,
  onChange,
  placeholder = "Selecciona una fecha...",
  disabled = false,
  className = "",
  minDate,
  maxDate,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "Tab",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
    ];

    const allowedChars = ["/", ":", ".", "-"];

    if (allowedKeys.includes(e.key)) return;

    if (e.ctrlKey || e.metaKey) return;

    if (/^[0-9]$/.test(e.key)) return;

    if (allowedChars.includes(e.key)) return;

    e.preventDefault();
  };

  return (
    <div className={`relative w-full ${className} h-fit`}>
      <DatePicker
        onKeyDown={handleKeyDown}
        selected={value}
        onChange={onChange}
        disabled={disabled}
        locale={es}
        dateFormat="dd/MM/yyyy"
        placeholderText={placeholder}
        minDate={minDate ?? undefined}
        maxDate={maxDate ?? undefined}
        className={`w-full border border-gray-400 rounded-md text-gray-800 text-sm z-99
          px-3 py-[6px] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none
          transition-all min-h-[3rem] flex items-center
          ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"}`}
        calendarClassName="rounded-lg shadow-md border border-gray-200"
        popperClassName="z-[99999]"
        portalId="root-portal"
        popperPlacement="bottom-start"
        popperContainer={({ children }) => {
          const el = document.getElementById("datepicker-container");
          return el ? ReactDOM.createPortal(children, el) : children;
        }}
      />
    </div>
  );
};

export default DatePickerSelect;
