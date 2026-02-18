interface ErrorModalProps {
  message: string;
  isOpen: boolean;
  onClose: () => void;
  type?: "warning" | "error" | "aprobado"; 
}

export default function ErrorModal({
  message,
  isOpen,
  onClose,
  type = "error", 
}: ErrorModalProps) {
  if (!isOpen) return null;

  let bgColor = "";
  let iconColor = "";
  let iconPath = "";

  switch (type) {
    case "warning":
      bgColor = "bg-yellow-100";
      iconColor = "text-yellow-600";
      iconPath =
        "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z";
      break;
    case "aprobado":
      bgColor = "bg-green-100";
      iconColor = "text-green-600";
      iconPath = "M5 13l4 4L19 7";
      break;
    default: // error
      bgColor = "bg-red-100";
      iconColor = "text-red-600";
      iconPath = "M6 18L18 6M6 6l12 12"; 
      break;
  }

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
          {/* Icono dinámico */}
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

          {/* Mensaje */}
          <p className="text-gray-800 mb-4 whitespace-pre-line">{message}</p>

          <div className="flex gap-4 justify-center">
            <button
              onClick={onClose}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
