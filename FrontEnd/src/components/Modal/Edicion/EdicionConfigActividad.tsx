import { useEffect, useState } from "react";
import type {
  GetListaConfigActividadesResponse,
  PostRegistrarConfigActividades,
  PutActualizarConfigActividades,
} from "../../../models/Configuracion";
import { useAuth } from "../../../hooks/useAuth";
import ErrorModal from "../Mensaje/ErrorModal";
import CheckboxInput from "../../../libreria/componentes/CheckboxInput";
import DropdownSearch, {
  type OptionType,
} from "../../../libreria/componentes/DropdownSearch";
import TextInput from "../../../libreria/componentes/TextInput";
import type {
  GetListaActividadesXCategoriaResponse,
  GetListaAmbitoResponse,
  GetListaTipoActividadResponse,
  GetListaTipoPeriodoResponse,
} from "../../../models/General";
import {
  getListarActividadXCat,
  getListarAmbito,
  getListarTipoActividad,
  getListarTipoPeriodo,
} from "../../../services/GeneralService";
import {
  postRegistrarConfiguracion,
  putActualizarConfiguracion,
} from "../../../services/ConfiguracionService";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAceptar?: (rpta: number) => void;
  configuracion?: GetListaConfigActividadesResponse | null;
  codigoAccion?: number;
  codLocal?: OptionType | null;
  codCategoria?: OptionType | null;
  disabledPermiso?: boolean;
}

export default function EdicionConfigActividad({
  isOpen,
  onClose,
  onAceptar,
  configuracion = null,
  codigoAccion = 0,
  codLocal = null,
  codCategoria = null,
  disabledPermiso = false,
}: ModalProps) {
  const { user } = useAuth();

  //Loading
  const [loading, setLoading] = useState(false);

  //Seleccionar informacion para el modal Error
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  //Data Formulario
  const [textYear, setTextYear] = useState("");

  const [textLocal, setTextLocal] = useState("");

  const [textCategoria, setTextCategoria] = useState("");

  const [listaActividad, setListaActividad] = useState<OptionType[]>([]);
  const [actividadSeleccion, setActividadSeleccion] =
    useState<OptionType | null>(null);

  const [listaTipoActividad, setListaTipoActividad] = useState<OptionType[]>(
    []
  );
  const [tipoActividadSeleccion, setTipoActividadSeleccion] =
    useState<OptionType | null>(null);

  const [swCompetencia, setSwCompetencia] = useState(false);

  const [swMultiPunto, setSwMultiPunto] = useState(false);

  const [swPuntajeSelectivo, setSwPuntajeSelectivo] = useState(false);

  const [listaTipoPeriodo, setListaTipoPeriodo] = useState<OptionType[]>([]);
  const [tipoPeriodoSeleccion, setTipoPeriodoSeleccion] =
    useState<OptionType | null>(null);

  const [listaAmbito, setListaAmbito] = useState<OptionType[]>([]);
  const [ambitoSeleccion, setAmbitoSeleccion] = useState<OptionType | null>(
    null
  );

  const [swActivo, setSwActivo] = useState(false);
  const [swActivoDisable, setSwActivoDisable] = useState(false);

  useEffect(() => {
    ListarActividadXCategoria();
    ListarTipoActividad();
    ListarTipoPeriodo();
    ListarAmbito();

    if (codLocal) {
      setTextLocal(codLocal.label);
    }
    if (codCategoria) {
      setTextCategoria(codCategoria.label);
    }
    if (codigoAccion == 1) {
      const currentYear = new Date().getFullYear();
      setTextYear(currentYear.toString());

      setSwActivo(true);
      setSwActivoDisable(true);
    } else {
      setTextYear(configuracion?.codigoYear.toString() ?? "");
      setSwActivo(configuracion?.swActivo ?? false);
      setSwCompetencia(configuracion?.swCompetencia ?? false);
      setSwPuntajeSelectivo(configuracion?.swPuntajeSelectivo ?? false);
    }
  }, [user]);

  async function ListarActividadXCategoria() {
    try {
      const data = await getListarActividadXCat(
        Number(codCategoria?.value ?? 0)
      );

      const actividadAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaActividadesXCategoriaResponse) => ({
          value: a.codigoActividad,
          label: a.nombreActividad.toString(),
        })
      );

      setListaActividad(actividadAdaptados);

      if (codigoAccion != 1) {
        setActividadSeleccion(
          actividadAdaptados.find(
            (e) =>
              Number(e.value ?? 0) ===
              Number(configuracion?.codigoActividad ?? 0)
          ) ?? null
        );
      }
    } catch (error) {
      console.error("Error al obtener lista año:", error);
      setListaActividad([]);
    }
  }

  async function ListarTipoActividad() {
    try {
      const data = await getListarTipoActividad();

      const tipoActividadAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaTipoActividadResponse) => ({
          value: a.codigoTipoActividad,
          label: a.nombreTipoActividad.toString(),
        })
      );

      setListaTipoActividad(tipoActividadAdaptados);
      if (codigoAccion != 1) {
        setTipoActividadSeleccion(
          tipoActividadAdaptados.find(
            (e) =>
              Number(e.value ?? 0) ===
              Number(configuracion?.codigoTipoActividad ?? 0)
          ) ?? null
        );
      }
    } catch (error) {
      console.error("Error al obtener lista año:", error);
      setListaTipoActividad([]);
    }
  }

  async function ListarTipoPeriodo() {
    try {
      const data = await getListarTipoPeriodo();

      const tipoPeriodoAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaTipoPeriodoResponse) => ({
          value: a.codigoTipoPeriodo,
          label: a.nombreTipoPeriodo.toString(),
        })
      );

      setListaTipoPeriodo(tipoPeriodoAdaptados);

      if (codigoAccion != 1) {
        setTipoPeriodoSeleccion(
          tipoPeriodoAdaptados.find(
            (e) =>
              Number(e.value ?? 0) ===
              Number(configuracion?.codigoTipoPeriodo ?? 0)
          ) ?? null
        );
      }
    } catch (error) {
      console.error("Error al obtener lista año:", error);
      setListaTipoPeriodo([]);
    }
  }

  async function ListarAmbito() {
    try {
      const data = await getListarAmbito();

      const ambitoAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaAmbitoResponse) => ({
          value: a.codigoAmbito,
          label: a.nombreAmbito,
        })
      );

      setListaAmbito(ambitoAdaptados);

      if (codigoAccion != 1) {
        setAmbitoSeleccion(
          ambitoAdaptados.find(
            (e) =>
              Number(e.value ?? 0) === Number(configuracion?.codigoAmbito ?? 0)
          ) ?? null
        );
      }
    } catch (error) {
      console.error("Error al obtener lista año:", error);
      setListaAmbito([]);
    }
  }

  async function postRegistrar() {
    const codigoYear = new Date().getFullYear();
    const codigoLocal = codLocal?.value.toString() ?? "";
    const codigoCategoria = Number(codCategoria?.value ?? 0);
    const codigoActivdad = Number(actividadSeleccion?.value ?? 0);
    const codigoTipoActividad = Number(tipoActividadSeleccion?.value ?? 0);
    const swCompeten = swCompetencia;
    const swMultiPun = swMultiPunto;
    const swPuntajeSel = swPuntajeSelectivo;
    const codigoTipoPeriodo = Number(tipoPeriodoSeleccion?.value ?? 0);
    const codigoAmbito = Number(ambitoSeleccion?.value ?? 0);
    const codigoUsuario = Number(user?.codigoUsuario ?? 0);

    const data: PostRegistrarConfigActividades = {
      codigoYear: codigoYear,
      codigoLocal: codigoLocal,
      codigoCategoria: codigoCategoria,
      codigoActividad: codigoActivdad,
      codigoTipoActividad: codigoTipoActividad,
      swCompetencia: swCompeten,
      swMultiPunto: swMultiPun,
      swPuntajeSelectivo: swPuntajeSel,
      codigoTipoPeriodo: codigoTipoPeriodo,
      codigoAmbito: codigoAmbito,
      codigoUsuario: codigoUsuario,
    };

    const valActividad = !codigoActivdad || codigoActivdad <= 0;
    const valTipoActividad = !codigoTipoActividad || codigoTipoActividad <= 0;
    const valTipoPeriodo = !codigoTipoPeriodo || codigoTipoPeriodo <= 0;
    const valAmbito = !codigoAmbito || codigoAmbito <= 0;

    if (valActividad || valTipoActividad || valTipoPeriodo || valAmbito) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valActividad ? "- Seleccione ACTIVIDAD\n" : "") +
        (valTipoActividad ? "- Seleccione TIPO ACTIVIDAD\n" : "") +
        (valTipoPeriodo ? "- Seleccione TIPO PERIODO\n" : "") +
        (valAmbito ? "- Seleccione TIPO AMBITO\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      setLoading(true);
      const dataAgregadaResult = await postRegistrarConfiguracion(data);

      if (dataAgregadaResult.data?.rpta == 1) {
        setErrorMessage(dataAgregadaResult.data.mensaje);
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

  async function putActualizar() {
    const codigoYear = Number(configuracion?.codigoYear ?? 0);
    const codigoLocal = codLocal?.value.toString() ?? "";
    const codigoCategoria = Number(codCategoria?.value ?? 0);
    const codigoActivdad = Number(actividadSeleccion?.value ?? 0);
    const codigoTipoActividad = Number(tipoActividadSeleccion?.value ?? 0);
    const swCompeten = swCompetencia;
    const swMultiPun = swMultiPunto;
    const swPuntajeSel = swPuntajeSelectivo;
    const codigoTipoPeriodo = Number(tipoPeriodoSeleccion?.value ?? 0);
    const codigoAmbito = Number(ambitoSeleccion?.value ?? 0);
    const swAct = swActivo;
    const codigoUsuario = Number(user?.codigoUsuario ?? 0);

    const data: PutActualizarConfigActividades = {
      codigoYear: codigoYear,
      codigoLocal: codigoLocal,
      codigoCategoria: codigoCategoria,
      codigoActividad: codigoActivdad,
      codigoTipoActividad: codigoTipoActividad,
      swCompetencia: swCompeten,
      swMultiPunto: swMultiPun,
      swPuntajeSelectivo: swPuntajeSel,
      codigoTipoPeriodo: codigoTipoPeriodo,
      codigoAmbito: codigoAmbito,
      swActivo: swAct,
      codigoUsuario: codigoUsuario,
    };

    const valTipoActividad = !codigoTipoActividad || codigoTipoActividad <= 0;
    const valTipoPeriodo = !codigoTipoPeriodo || codigoTipoPeriodo <= 0;
    const valAmbito = !codigoAmbito || codigoAmbito <= 0;

    if (valTipoActividad || valTipoPeriodo || valAmbito) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valTipoActividad ? "- Seleccione TIPO ACTIVIDAD\n" : "") +
        (valTipoPeriodo ? "- Seleccione TIPO PERIODO\n" : "") +
        (valAmbito ? "- Seleccione TIPO AMBITO\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      setLoading(true);
      const dataActualizarResult = await putActualizarConfiguracion(data);

      if (dataActualizarResult.data?.rpta == 1) {
        setErrorMessage(dataActualizarResult.data.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);

        if (onAceptar) {
          onAceptar(1);
        }
      } else {
        setErrorMessage(dataActualizarResult.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      console.log("Error generado: ", error);
      setErrorMessage(
        "Error al actualizar actividad. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  const handleCloseModal = () => {
    onClose?.();
  };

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
            {disabledPermiso
              ? "Consulta configuración actividad"
              : codigoAccion == 1
              ? "Nueva configuración actividad"
              : codigoAccion == 2
              ? "Edición configuración actividad: " +
                truncateText(configuracion?.nombreActividad ?? "", 100)
              : ""}
          </p>

          {disabledPermiso ? (
            ""
          ) : (
            <p className="text-gray-400 mb-2 text-base text-left">
              Ingresar los datos de la actividad. Campos Obligatorios (*)
            </p>
          )}
        </div>

        <div className="overflow-y-auto max-h-[65vh] sm:max-h-[80vh] pr-2">
          <div className="mb-4 mt-3">
            <label
              htmlFor="alumno-select"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Año: <span className="font-extrabold">{textYear}</span>
            </label>
          </div>

          <div className="mb-4 mt-3">
            <label
              htmlFor="alumno-select"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Local: <span className="font-extrabold">{textLocal}</span>
            </label>
          </div>

          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoría: <span className="font-extrabold">{textCategoria}</span>
            </label>
          </div>

          {/* Selección de Actividad */}
          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Actividad: (*)
            </label>

            <DropdownSearch
              options={listaActividad}
              value={actividadSeleccion}
              onChange={setActividadSeleccion}
              placeholder="Escribe para buscar..."
              isClearable={false}
              isSearchable={false}
              disabled={codigoAccion == 2 || disabledPermiso}
              includeSelectOption={true}
            />
          </div>

          {/* Selección de Tipo Actividad */}
          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Actividad: (*)
            </label>

            <DropdownSearch
              options={listaTipoActividad}
              value={tipoActividadSeleccion}
              onChange={setTipoActividadSeleccion}
              placeholder="Escribe para buscar..."
              isClearable={false}
              isSearchable={false}
              disabled={disabledPermiso}
              includeSelectOption={true}
            />
          </div>

          {/* Selección de Tipo Periodo */}
          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Periodo: (*)
            </label>

            <DropdownSearch
              options={listaTipoPeriodo}
              value={tipoPeriodoSeleccion}
              onChange={setTipoPeriodoSeleccion}
              placeholder="Escribe para buscar..."
              isClearable={false}
              isSearchable={false}
              disabled={disabledPermiso}
              includeSelectOption={true}
            />
          </div>

          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ambito: (*)
            </label>

            <DropdownSearch
              options={listaAmbito}
              value={ambitoSeleccion}
              onChange={setAmbitoSeleccion}
              placeholder="Escribe para buscar..."
              isClearable={false}
              isSearchable={false}
              disabled={disabledPermiso}
              includeSelectOption={true}
            />
          </div>

          <div className="mb-4 mt-3 grid grid-cols-1 sm:grid-cols-2  gap-3">
            <CheckboxInput
              label="Competencia"
              checked={swCompetencia}
              onChange={setSwCompetencia}
              disabled={disabledPermiso}
            />

            <CheckboxInput
              label="MultiPunto"
              checked={swMultiPunto}
              onChange={setSwMultiPunto}
              disabled={disabledPermiso}
            />

            <CheckboxInput
              label="Puntaje Selectivo"
              checked={swPuntajeSelectivo}
              onChange={setSwPuntajeSelectivo}
              disabled={disabledPermiso}
            />

            <CheckboxInput
              label="Activo"
              checked={swActivo}
              onChange={setSwActivo}
              disabled={disabledPermiso || swActivoDisable}
            />
          </div>
        </div>

        <div className="flex gap-4 justify-center mt-4">
          <button
            onClick={() => {
              if (codigoAccion == 1) {
                postRegistrar();
              } else if (codigoAccion == 2) {
                putActualizar();
              }
            }}
            className={`px-6 py-2 rounded-lg font-semibold 
              ${
                disabledPermiso
                  ? "bg-gray-300 text-black cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600 transition-colors"
              }`}
            disabled={disabledPermiso}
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
