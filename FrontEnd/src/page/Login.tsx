import { useNavigate } from "react-router-dom";
import { loginService } from "../services/loginService";
import "../css/Login.css";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import ErrorModal from "../components/Modal/Mensaje/ErrorModal";
import bienvenida from "../assets/img/bienvenida.png";
import ReCAPTCHA from "react-google-recaptcha";
import { useRef } from "react";

function Login() {
  const [IdUsuario, setIdUsuario] = useState("");
  const [Contrasena, setContrasena] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  //Seleccionar informacion para el modal
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const captchaRef = useRef<ReCAPTCHA>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = captchaRef.current?.getValue();
    if (!token) {
      setErrorMessage("Por favor, verifica el captcha.");
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    if (IdUsuario.trim() === "") {
      setErrorMessage("Ingrese su usuario");
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    if (Contrasena.trim() === "") {
      setErrorMessage("Ingrese su contraseña");
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      const result = await loginService(IdUsuario, Contrasena);

      if (!result.success) {
        setErrorMessage(result.message);
        setErrorType("error");
        setModalOpen(true);
        return;
      } else {
        if (!result.data) return;

        if (result.data.codigoCentroCosto === "06") {
          result.data.codigoCentroCosto = "01";
        }

        login(result.data);

        //const codigoGrupo = Number(result.data.codigoGrupo);

        navigate("/inicio/inicio");

        /*
        if (codigoGrupo === COD_GRUPO.SISTEMAS) {
          navigate("/inicio/Actividades");
        } else if (codigoGrupo === COD_GRUPO.ADMINISTRADOR) {
          navigate("/inicio/reunionesA");
        } else {
          
        }
        */
      }
    } catch (error) {
      console.log("Error generado: ", error);
      setErrorMessage("Error al iniciar sesión. Comuníquese con sistemas.");
      setErrorType("error");
      setModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center">
      {/* Contenedor central */}
      <div className="w-full max-w-5xl mx-auto flex flex-col md:flex-row items-center md:justify-center gap-8 px-6">
        {/* Columna izquierda con imagen */}
        <div className="w-full md:w-1/2 flex justify-center items-center p-4">
          {/*src/assets/img/bienvenida.png*/}
          <img
            src={bienvenida}
            alt="Imagen Login"
            className="w-full max-w-[340px] h-auto rounded-lg sm:w-sm"
          />
        </div>

        {/* Columna derecha con formulario */}
        <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-4">
          <h2 className="text-xl font-bold text-brand-dark mb-6 text-center md:text-3xl">
            Inicia sesión en tu cuenta
          </h2>

          <div className="w-[96%] mx-[2%] max-w-md px-6 py-11 shadow-xl rounded-xl mb-6 bg-white border-gray-200 border">
            <form
              className="space-y-4"
              onSubmit={handleLogin}
              name="loginForm"
              autoComplete="on"
            >
              <div>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand outline-none"
                  placeholder="Introduce tu usuario"
                  onChange={(e) => setIdUsuario(e.target.value)}
                />
              </div>

              <div>
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand outline-none"
                  placeholder="Introduce tu clave"
                  onChange={(e) => setContrasena(e.target.value)}
                />
              </div>

              <div className="w-full flex justify-center scale-[.90] sm:scale-100 origin-center">
                <ReCAPTCHA
                  sitekey="6LegJfErAAAAAAFNt6ujlAYkblj693hnO99XuVGh"
                  ref={captchaRef}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-brand-dark transition"
              >
                Ingresar
              </button>
            </form>
          </div>

          <p className="text-lg font-bold text-brand-dark text-center">
            ¿Olvidaste tu clave?
            <a className="text-blue-600 hover:underline"> Clic aquí {"->"}</a>
          </p>
        </div>
      </div>

      {/* Modal de error */}
      <ErrorModal
        message={errorMessage}
        isOpen={modalOpen}
        type={errorType}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

export default Login;
