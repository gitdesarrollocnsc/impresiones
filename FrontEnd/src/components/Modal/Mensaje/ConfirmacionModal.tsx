interface ErrorModalProps {
  title?: string; // 🔹 Nuevo campo opcional
  message: string;
  isOpen: boolean;
  onAceptar: () => void;
  onClose: () => void;
}

export default function ConfirmacionModal({
  title = "",
  message,
  isOpen,
  onAceptar,
  onClose,
}: ErrorModalProps) {
  if (!isOpen) return null;

  const bgColor = "bg-yellow-100";
  const iconColor = "text-yellow-600";
  const iconPath =
    "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z";

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          {/* Icono */}
          <div
            className={`mx-auto w-16 h-16 ${bgColor} rounded-full flex items-center justify-center mb-4`}
          >
            <svg
              className={`w-8 h-8 ${iconColor}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={iconPath}
              />
            </svg>
          </div>

          {/* 🔹 Mostrar el título solo si existe */}
          {title && (
            <h2 className="text-lg font-bold text-gray-900 mb-2">{title}</h2>
          )}

          {/* Mensaje */}
          <p className="text-gray-800 mb-4 text-sm">{message}</p>

          {/* Botones */}
          <div className="flex gap-4 justify-center">
            <button
              onClick={onAceptar}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
            >
              Aceptar
            </button>
            <button
              onClick={onClose}
              className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition-colors font-semibold"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
