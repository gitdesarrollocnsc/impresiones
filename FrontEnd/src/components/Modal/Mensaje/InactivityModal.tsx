// components/InactivityModal.tsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";

const InactivityModal = () => {
  const [showModal, setShowModal] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const countdownRef = useRef<number | null>(null);

  // Escuchar el evento personalizado para mostrar el modal
  useEffect(() => {
    const handleShowModal = () => {
      console.log("Modal de inactividad activado");
      setShowModal(true);
      setCountdown(60);
    };

    window.addEventListener("showInactivityModal", handleShowModal);

    return () => {
      window.removeEventListener("showInactivityModal", handleShowModal);
    };
  }, []);

  // Countdown automático
  useEffect(() => {
    if (showModal && countdown > 0) {
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (countdownRef.current) clearInterval(countdownRef.current);
            handleLogout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000) as unknown as number;
    }

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    };
  }, [showModal]);

  const handleContinue = () => {
    console.log("Usuario eligió mantener la sesión");
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setShowModal(false);
    // Disparar evento para resetear el timer de inactividad
    window.dispatchEvent(new Event("userActivity"));
  };

  const handleLogout = () => {
    console.log("Cerrando sesión por inactividad");
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setShowModal(false);
    logout();
    navigate("/login");
  };

  // Prevenir que el modal se cierre con clicks fuera de él
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  if (!showModal) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="text-center">
          {/* Icono de advertencia */}
          <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>

          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Sesión por expirar
          </h2>
          <p className="text-gray-600 mb-4">
            Tu sesión está por expirar por inactividad. ¿Deseas continuar?
          </p>

          <div className="mb-6">
            <div className="bg-red-100 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 font-semibold">
                La sesión se cerrará automáticamente en:
              </p>
              <p className="text-2xl font-bold text-red-800 mt-1">
                {countdown} segundos
              </p>
            </div>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
            <div
              className="bg-red-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${(countdown / 60) * 100}%` }}
            />
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={handleContinue}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors font-semibold"
            >
              Mantener sesión
            </button>
            <button
              onClick={handleLogout}
              className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition-colors font-semibold"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InactivityModal;
