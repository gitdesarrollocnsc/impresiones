import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { es } from "date-fns/locale";
import { Calendar } from "lucide-react";
import "../../css/DatePicker.css";

interface DateRangePickerSelectProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (range: [Date | null, Date | null]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const DateRangePickerSelect: React.FC<DateRangePickerSelectProps> = ({
  startDate,
  endDate,
  onChange,
  placeholder = "Selecciona un rango de fechas...",
  disabled = false,
  className = "",
}) => {
  return (
    <div className={`relative ${className}`}>
      <DatePicker
        selectsRange
        startDate={startDate}
        endDate={endDate}
        onChange={(update) => onChange(update as [Date | null, Date | null])}
        disabled={disabled}
        locale={es}
        dateFormat="dd/MM/yyyy"
        placeholderText={placeholder}
        className={`w-full rounded-md border border-gray-400 px-3 py-2 text-gray-800 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all ${
          disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"
        }`}
        calendarClassName="rounded-lg shadow-md border border-gray-200"
        popperPlacement="bottom-start"
        popperClassName="z-[99999]"
      />

      {/* Ícono de calendario */}
      <Calendar
        size={18}
        className="absolute right-3 top-2.5 text-gray-400 pointer-events-none"
      />
    </div>
  );
};

export default DateRangePickerSelect;
