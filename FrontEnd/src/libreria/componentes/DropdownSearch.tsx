import React from "react";
import Select from "react-select";

export interface OptionType {
  value: string | number;
  label: string;
  valorextra1?: string;
  valorextra2?: string;
  valorextra3?: string;
  valorextra4?: string;
  valorextra5?: string;
  valorextra6?: string;
}

interface DropdownSearchProps {
  options: OptionType[];
  onChange: (selected: OptionType | null) => void;
  placeholder?: string;
  value?: OptionType | null;
  isSearchable?: boolean;
  isClearable?: boolean;
  className?: string;
  maxVisibleOptions?: number;
  maxVisibleWhenTyping?: number;
  disabled?: boolean;

  // ✅ NUEVO: si quieres incluir opción “Seleccione”
  includeSelectOption?: boolean;
}

const DropdownSearch: React.FC<DropdownSearchProps> = ({
  options,
  onChange,
  placeholder = "Selecciona una opción...",
  value,
  isSearchable = true,
  isClearable = true,
  className = "",
  maxVisibleOptions = 300,
  maxVisibleWhenTyping = 1000,
  disabled = false,

  includeSelectOption = false, //por defecto NO agrega “Seleccione”
}) => {
  const [inputValue, setInputValue] = React.useState("");

  // opción “Seleccione”
  const defaultOption: OptionType = React.useMemo(
    () => ({ value: -1, label: "[Seleccione]" }),
    []
  );

  // 🔹 agregar select según el prop
  const finalOptions = React.useMemo(() => {
    return includeSelectOption ? [defaultOption, ...options] : options;
  }, [includeSelectOption, options, defaultOption]);

  // 🔹 límite según texto
  const limit =
    inputValue.trim().length >= 3 ? maxVisibleWhenTyping : maxVisibleOptions;

  // 🔹 Filtrado
  const filteredOptions = React.useMemo(() => {
    if (!inputValue.trim()) return finalOptions.slice(0, limit);

    const q = inputValue.toLowerCase();
    const filtered = finalOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q)
    );

    return filtered.slice(0, limit);
  }, [finalOptions, inputValue, limit]);

  // 🔹 reset al cerrar menú
  const handleInputChange = (val: string, meta: any) => {
    if (meta.action === "menu-close" || meta.action === "input-blur") {
      setInputValue("");
      return "";
    }

    if (meta.action === "input-change") {
      setInputValue(val);
      return val;
    }

    return val;
  };

  // 🔹 valor por defecto solo si incluye “Seleccione”
  const selectedValue = includeSelectOption
    ? value ?? defaultOption
    : value ?? null;

  return (
    <div className={`relative ${className}`}>
      <Select
        isDisabled={disabled}
        options={filteredOptions}
        value={selectedValue}
        onChange={onChange}
        onInputChange={handleInputChange}
        filterOption={() => true}
        placeholder={placeholder}
        isClearable={isClearable}
        isSearchable={isSearchable}
        noOptionsMessage={() =>
          inputValue ? "Sin resultados" : "Sin opciones"
        }
        getOptionLabel={(option) => option.label}
        getOptionValue={(option) => option.value.toString()}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        styles={{
          control: (base, state) => ({
            ...base,
            borderRadius: "0.375rem",
            borderColor: state.isFocused ? "#3b82f6" : "#9ca3af",
            padding: "0.25rem 0.5rem",
            boxShadow: "none",
            "&:hover": { borderColor: "#3b82f6" },
            minHeight: "2.5rem",
          }),
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          menuList: (base) => ({ ...base, width: "100%" }),
        }}
      />

      {filteredOptions.length < finalOptions.length && !disabled && (
        <div className="text-xs text-gray-500 mt-1">
          Mostrando {filteredOptions.length} de {finalOptions.length}
        </div>
      )}
    </div>
  );
};

export default DropdownSearch;
