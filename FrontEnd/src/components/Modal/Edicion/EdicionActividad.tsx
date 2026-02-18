import { useEffect, useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import ErrorModal from "../Mensaje/ErrorModal";
import DropdownSearch, {
  type OptionType,
} from "../../../libreria/componentes/DropdownSearch";
import TextInput from "../../../libreria/componentes/TextInput";
import CheckboxInput from "../../../libreria/componentes/CheckboxInput";
import type { GetListaActividadesResponse } from "../../../models/Actividades";
import {
  getObtenerActividad,
  postRegistrarActividades,
  putActualizarActividades,
} from "../../../services/ActividadService";
import {
  getListarCategorias,
  getListarMotivoPuntj,
} from "../../../services/GeneralService";
import type {
  GetListaCategoriasResponse,
  GetListaMotivoPuntjResponse,
} from "../../../models/General";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAceptar?: (rpta: number) => void;
  actividad?: GetListaActividadesResponse | null;
  codigoAccion?: number;
  disablePermiso?: boolean;
}

export default function EdicionActividad({
  isOpen,
  onClose,
  onAceptar,
  actividad = null,
  codigoAccion = 0,
  disablePermiso = false,
}: ModalProps) {
  const { user } = useAuth();

  //Loading
  const [loading, setLoading] = useState(false);

  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [categoriaSeleccion, setCategoriaSeleccion] =
    useState<OptionType | null>(null);

  const [listaMotivoPuntj, setListaMotivoPuntj] = useState<OptionType[]>([]);
  const [motivoPuntjSeleccion, setMotivoPuntjSeleccion] =
    useState<OptionType | null>(null);

  //Seleccionar informacion para el modal Error
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [textNombre, setTextNombre] = useState("");
  const [activo, setActivo] = useState(false);

  const [disableActivo, setDisableActivo] = useState(false);

  useEffect(() => {
    const ejecutarFlujo = async () => {
      try {
        const categorias = await ListaCategoria();
        const motivo = await ListaMotivoPuntaje();

        if (codigoAccion === 1) {
          setActivo(true);
          setDisableActivo(true);
        } else if (codigoAccion === 2 && categorias.length > 0) {
          ObtenerActividad(actividad?.codigoActividad ?? 0, categorias, motivo);
        }
      } catch (error) {
        console.error("Error en el flujo principal:", error);
      }
    };

    ejecutarFlujo();
  }, [user, codigoAccion]);

  const handleCloseModal = () => {
    ReiniciarData();
    onClose?.(); // cierra el modal principal
  };

  async function ListaCategoria() {
    try {
      const data = await getListarCategorias();

      const categoriasAdaptados: OptionType[] = (data.data ?? [])
        .filter((a: GetListaCategoriasResponse) => a.codigoCategoria > 0)
        .map((a: GetListaCategoriasResponse) => ({
          value: a.codigoCategoria,
          label: a.nombreCategoria,
        }));

      setListaCategoria(categoriasAdaptados);

      return categoriasAdaptados;
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setErrorMessage("Error al obtener lista categorias.");
      setErrorType("error");
      setModalOpen(true);
      setListaCategoria([]);
      return [];
    }
  }

  async function ListaMotivoPuntaje() {
    try {
      const data = await getListarMotivoPuntj();

      const motivoAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaMotivoPuntjResponse) => ({
          value: a.codigoMotivoPuntaje,
          label: a.descripcionMotivoPuntaje,
        })
      );

      setListaMotivoPuntj(motivoAdaptados);

      return motivoAdaptados;
    } catch (error) {
      console.error("Error al obtener lista Motivo Puntj:", error);
      setErrorMessage("Error al obtener lista motivo puntaje.");
      setErrorType("error");
      setModalOpen(true);
      setListaMotivoPuntj([]);
      return [];
    }
  }

  async function ObtenerActividad(
    codigoActividad: number,
    categorias: OptionType[],
    motivo: OptionType[]
  ) {
    try {
      const data = await getObtenerActividad(codigoActividad);

      if (data.data) {
        console.log("PruebaObtActi", data.data);

        const categoria = categorias.find(
          (e) => e.value == data.data?.codigoCategoria
        );

        const motivosel = motivo.find(
          (e) => e.value == data.data?.codigoMotivoPuntj
        );

        if (categoria) setCategoriaSeleccion(categoria);
        if (motivosel) setMotivoPuntjSeleccion(motivosel);

        setTextNombre(data.data?.nombreActividad);
        setActivo(data.data?.swActivo);
      }
    } catch (error) {
      console.error("Error al obtener actividad:", error);
      setErrorMessage("Error al obtener actividad.");
      setErrorType("error");
      setModalOpen(true);
    }
  }

  async function postRegistrarActividad() {
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);
    const codigoMotivoPuntaje = Number(motivoPuntjSeleccion?.value ?? 0);
    const nombreActividad = textNombre.trim();
    const swActividad = activo;

    const valCategoria = !codigoCategoria || codigoCategoria <= 0;
    const valNombreActividad =
      !nombreActividad || nombreActividad.length < 2 || nombreActividad == "";
    const valMotivoPuntaje = !codigoMotivoPuntaje || codigoMotivoPuntaje <= 0;

    if (valCategoria || valNombreActividad || valMotivoPuntaje) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valNombreActividad ? "- Ingresar NOMBRE ACTIVIDAD\n" : "") +
        (valMotivoPuntaje ? "- Ingresar MOTIVO PUNTAJE\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    setLoading(true);

    try {
      const dataAgregadaResult = await postRegistrarActividades({
        codigoCategoria,
        nombreActividad,
        codigoMotivoPuntaje,
        swActivo: swActividad,
      });
      if (dataAgregadaResult.data?.rpta == 1) {
        ReiniciarData();

        setErrorMessage(dataAgregadaResult.data?.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);

        if (onAceptar) {
          onAceptar(1);
        }
      } else {
        setErrorMessage(dataAgregadaResult.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      console.log("Error generado: ", error);
      setErrorMessage(
        "Error al registrar actividad. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function putActualizarActividad() {
    const codigoActividad = actividad?.codigoActividad ?? 0;
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);
    const codigoMotivoPuntaje = Number(motivoPuntjSeleccion?.value ?? 0);
    const nombreActividad = textNombre.trim();
    const swActividad = activo;

    const valCategoria = !codigoCategoria || codigoCategoria <= 0;
    const valNombreActividad =
      !nombreActividad || nombreActividad.length < 2 || nombreActividad == "";
    const valMotivoPuntaje = !codigoMotivoPuntaje || codigoMotivoPuntaje <= 0;

    if (valCategoria || valNombreActividad || valMotivoPuntaje) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valNombreActividad ? "- Ingresar NOMBRE ACTIVIDAD\n" : "") +
        (valMotivoPuntaje ? "- Ingresar MOTIVO PUNTAJE\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    setLoading(true);

    try {
      const dataAgregadaResult = await putActualizarActividades({
        codigoActividad,
        codigoCategoria,
        nombreActividad,
        codigoMotivoPuntaje,
        swActivo: swActividad,
      });

      if (dataAgregadaResult.data?.rpta == 1) {
        ReiniciarData();

        setErrorMessage(dataAgregadaResult.data?.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);

        if (onAceptar) {
          onAceptar(1);
        }
      } else {
        setErrorMessage(dataAgregadaResult.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage(
        "Error al registrar actividad. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  function ReiniciarData() {
    setCategoriaSeleccion(null);
    setTextNombre("");
    setMotivoPuntjSeleccion(null);
  }

  const truncateText = (text: string, maxLength: number = 100) => {
    if (!text) return "";
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div
        className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b-gray-400 border-b-2">
          <p className="text-gray-700 text-lg font-semibold text-left">
            {disablePermiso
              ? "Consulta Actividad"
              : codigoAccion == 1
              ? "Nueva Actividad"
              : codigoAccion == 2
              ? "Edición Actividad: " +
                truncateText(actividad?.nombreActividad ?? "", 100)
              : ""}
          </p>
          {disablePermiso ? (
            ""
          ) : (
            <p className="text-gray-400 mb-2 text-base text-left">
              Ingresar los datos de la actividad. Campos Obligatorios (*)
            </p>
          )}
        </div>

        {/* Selección de Categoria */}
        <div className="mb-4 mt-3">
          <label
            htmlFor="alumno-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Categoría: (*)
          </label>

          <DropdownSearch
            options={listaCategoria}
            value={categoriaSeleccion}
            onChange={setCategoriaSeleccion}
            placeholder="Escribe para buscar..."
            isClearable={false}
            isSearchable={false}
            disabled={disablePermiso}
            includeSelectOption={true}
          />
        </div>

        <div className="mb-4 mt-3">
          <label
            htmlFor="alumno-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Nombre: (*)
          </label>

          <TextInput
            value={textNombre}
            onChange={setTextNombre}
            placeholder="Descripcion"
            className="col-span-3"
            disabled={disablePermiso}
            allowedChars={/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9 .,\-:_;()/+?¿¡!%]*$/}
            maxLength={500}
          />
        </div>

        <div className="mb-4 mt-3">
          <label
            htmlFor="alumno-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Motivo de Puntaje: (*)
          </label>

          <DropdownSearch
            options={listaMotivoPuntj}
            value={motivoPuntjSeleccion}
            onChange={setMotivoPuntjSeleccion}
            placeholder="Escribe para buscar..."
            isClearable={false}
            isSearchable={false}
            disabled={disablePermiso}
            includeSelectOption={true}
          />
        </div>

        <div className="mb-4 mt-3">
          <CheckboxInput
            label="Activo"
            checked={activo}
            onChange={setActivo}
            disabled={disablePermiso || disableActivo}
          />
        </div>

        <div className="flex gap-4 justify-center mt-4">
          <button
            onClick={() => {
              if (codigoAccion == 1) {
                postRegistrarActividad();
              } else if (codigoAccion == 2) {
                putActualizarActividad();
              }
            }}
            className={` px-6 py-2 rounded-lg font-semibold 
              ${
                disablePermiso
                  ? "bg-gray-300 text-black cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600 transition-colors"
              }`}
            disabled={disablePermiso}
          >
            Aceptar
          </button>

          <button
            onClick={() => {
              onClose();
            }}
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition-colors font-semibold"
          >
            Cancelar
          </button>
        </div>
      </div>

      <ErrorModal
        message={errorMessage}
        isOpen={modalOpen}
        type={errorType}
        onClose={() => {
          if (errorType == "aprobado") {
            handleCloseModal();
          } else {
            setModalOpen(false);
          }
        }}
      />

      {loading && (
        <div className="fixed inset-0 bg-blue-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-white mb-4"></div>
            <span className="text-white text-lg font-semibold">
              Cargando...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
