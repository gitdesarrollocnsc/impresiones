import { useEffect, useState } from "react";
import DropdownSearch, {
  type OptionType,
} from "../../../libreria/componentes/DropdownSearch";
import TextInput from "../../../libreria/componentes/TextInput";
import type {
  GetListarRegistrarPuntajeTabla5Response,
  PostRegistrarRegistroPuntaje,
  PutActualizarRegistroPuntaje,
} from "../../../models/RegistroPuntaje";
import ErrorModal from "../Mensaje/ErrorModal";
import { useAuth } from "../../../hooks/useAuth";
import DatePickerSelect from "../../../libreria/componentes/DatePickerSelect";
import {
  getListarAlumnoXGradoXSeccion,
  getListarMotivoMerito,
} from "../../../services/GeneralService";
import type {
  GetListaAlumnosXLocalResponse,
  GetListaMotivoMerito,
} from "../../../models/General";
import {
  postRegistrarRegistroPuntaje,
  putActualizarRegistroPuntaje,
} from "../../../services/RegistroPuntajeService";
import type { GetListarPuntajeXPosicionesResponse } from "../../../models/PuntajeXPosicion";
import { getListarPuntajeXMer } from "../../../services/PuntajeService";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAceptar?: (rpta: number) => void;
  regPuntaje?: GetListarRegistrarPuntajeTabla5Response | null;
  codigoAccion?: number;
  dataLocal?: OptionType | null;
  dataYear?: OptionType | null;
  dataGrado?: OptionType | null;
  dataSeccion?: OptionType | null;
  dataActividad?: OptionType | null;
  dataCagtegoria?: OptionType | null;
  disablePermiso?: boolean;
}

export default function EdicionRegPuntTip5({
  isOpen,
  onClose,
  onAceptar,
  regPuntaje = null,
  codigoAccion = 0,

  dataLocal = null,
  dataYear = null,
  dataGrado = null,
  dataSeccion = null,
  dataActividad = null,
  dataCagtegoria = null,

  disablePermiso = false,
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

  //Lista Alumno
  const [listaAlumno, setListaAlumno] = useState<OptionType[]>([]);
  const [alumnoSeleccion, setAlumnoSeleccion] = useState<OptionType | null>(
    null
  );

  //Lista Motivo de Merito
  const [listaMotivo, setListaMotivo] = useState<OptionType[]>([]);
  const [motivoSeleccion, setMotivoSeleccion] = useState<OptionType | null>(
    null
  );

  const [listaPuntXMer, setListaPuntXMer] = useState<
    GetListarPuntajeXPosicionesResponse[]
  >([]);
  const [puntXMerSeleccion, setPuntXMerSeleccion] =
    useState<GetListarPuntajeXPosicionesResponse | null>(null);

  //Fecha
  const [fechaInicio, setFechaInicio] = useState<Date | null>(null);

  //Observaciones
  const [textObservaciones, setTextObservaciones] = useState<string>("");

  //
  const [textYear, setTextYear] = useState<string>("");
  const [textAula, setTextAula] = useState<string>("");
  const [textActividad, setTextActividad] = useState<string>("");

  useEffect(() => {
    const local = dataLocal?.value.toString() ?? "";
    const year = Number(dataYear?.value ?? 0);
    const grado = Number(dataGrado?.value ?? 0);
    const seccion = Number(dataSeccion?.value ?? 0);

    setTextYear(dataYear?.label.toString() ?? "");
    setTextAula(
      (dataGrado?.valorextra1?.toString() ?? "") +
        " " +
        (dataSeccion?.label.toString() ?? "") +
        " de " +
        (dataLocal?.label.toString() ?? "")
    );
    setTextActividad(dataActividad?.label.toString() ?? "");

    listarMotivo();
    ListaPuntajeXMerito();

    if (codigoAccion == 1) {
      ListaAlumnoXGradoXSeccion(local, year, grado, seccion);
    } else {
      ListaAlumnoXGradoXSeccion(
        local,
        year,
        grado,
        seccion,
        regPuntaje?.codigoIntegrante
      );

      setFechaInicio(regPuntaje?.fechaRegistro ?? null);
      setTextObservaciones(regPuntaje?.observaciones ?? "");
    }
  }, []);

  const handleCloseModal = () => {
    reiniciarData();
    onClose?.();
  };

  async function ListaAlumnoXGradoXSeccion(
    codigoLocal: string,
    codigoYear: number,
    codigoGrado: number,
    codigoSeccion: number,
    codigoIntegrante: string = ""
  ) {
    try {
      const data = await getListarAlumnoXGradoXSeccion(
        codigoLocal,
        codigoYear,
        codigoGrado,
        codigoSeccion,
        codigoIntegrante
      );

      const categoriasAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaAlumnosXLocalResponse) => ({
          value: a.codigoIntegrante,
          label: a.nombreIntegrante,
          valorextra1: a.nombreCortoGrado,
          valorextra2: a.nombreSeccion,
          valorextra3: a.nombreFamilia,
          valorextra4: a.codigoGrado.toString(),
          valorextra5: a.codigoSeccion.toString(),
        })
      );

      setListaAlumno(categoriasAdaptados);

      if (codigoIntegrante != "") {
        const result =
          categoriasAdaptados.find(
            (e) => (e.value.toString() ?? "") == codigoIntegrante
          ) ?? null;
        setAlumnoSeleccion(result);
      } else {
        setAlumnoSeleccion(null);
      }
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
      setListaAlumno([]);
      setAlumnoSeleccion(null);
    }
  }

  async function listarMotivo() {
    try {
      const data = await getListarMotivoMerito();

      const meritoAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaMotivoMerito) => ({
          value: a.codigoMerito,
          label: a.nombreMerito,
        })
      );

      setListaMotivo(meritoAdaptados);

      if (codigoAccion != 1) {
        const merito = meritoAdaptados.find(
          (a) => a.value == regPuntaje?.codigoMotivoMerito
        );
        setMotivoSeleccion(merito ?? null);
      } else {
        setMotivoSeleccion(null);
      }
    } catch (error) {
      console.error("Error al obtener lista de motivo de merito:", error);
      setListaMotivo([]);
      setMotivoSeleccion(null);
    }
  }

  async function postRegistrar() {
    const valAlumno =
      Number(alumnoSeleccion?.value ?? 0) <= 0 || alumnoSeleccion == null;
    const valMotivo =
      Number(motivoSeleccion?.value ?? 0) <= 0 || motivoSeleccion == null;
    const valFecha = fechaInicio == null;

    if (valAlumno || valMotivo || valFecha) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valAlumno ? "- Ingresar ALUMNO\n" : "") +
        (valMotivo ? "- Ingresar MOTIVO\n" : "") +
        (valFecha ? "- Ingresar FECHA\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      setLoading(true);
      const dataEnvio: PostRegistrarRegistroPuntaje = {
        codigoLocal: dataLocal?.value.toString() ?? "",
        codigoGrado: Number(dataGrado?.value ?? 0),
        codigoSeccion: Number(dataSeccion?.value ?? 0),
        codigoCategoria: Number(dataCagtegoria?.value ?? 0),
        codigoActividad: Number(dataActividad?.value ?? 0),
        codigoIntegrante: alumnoSeleccion?.value.toString() ?? "",
        puntaje: puntXMerSeleccion?.puntaje ?? 0,
        ptjeFormativo: puntXMerSeleccion?.puntajeFormativo ?? 0,
        codigoUsuario: user?.codigoUsuario ?? 0,
        codigoMotivoMerito: Number(motivoSeleccion?.value ?? 0),

        observaciones: textObservaciones.trim() ?? "",
        fechaRegistro: fechaInicio ?? new Date(),
      };

      const data = await postRegistrarRegistroPuntaje(dataEnvio);

      if (data.success) {
        if (data.data?.rpta == 1) {
          reiniciarData();

          setErrorMessage(data.message);
          setErrorType("aprobado");
          setModalOpen(true);

          if (onAceptar) {
            onAceptar(1);
          }
        }
      } else {
        setErrorMessage(data.message);
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
    } finally {
      setLoading(false);
    }
  }

  async function putActualizar(item: GetListarRegistrarPuntajeTabla5Response) {
    const valAlumno =
      Number(alumnoSeleccion?.value ?? 0) <= 0 || alumnoSeleccion == null;
    const valMotivo =
      Number(motivoSeleccion?.value ?? 0) <= 0 || motivoSeleccion == null;
    const valFecha = fechaInicio == null;

    if (valAlumno || valMotivo || valFecha) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valAlumno ? "- Ingresar ALUMNO\n" : "") +
        (valMotivo ? "- Ingresar MOTIVO\n" : "") +
        (valFecha ? "- Ingresar FECHA\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      setLoading(true);
      const dataEnvio: PutActualizarRegistroPuntaje = {
        idRegistro: Number(item.idRegistro ?? 0),

        codigoYear: Number(dataYear?.value ?? 0),
        codigoLocal: dataLocal?.value.toString() ?? "",
        codigoCategoria: Number(dataCagtegoria?.value ?? 0),
        codigoActividad: Number(dataActividad?.value ?? 0),
        codigoGrado: Number(dataGrado?.value ?? 0),
        codigoSeccion: Number(dataSeccion?.value ?? 0),

        fechaRegistro: fechaInicio ?? new Date(),
        codigoIntegrante: alumnoSeleccion?.value.toString() ?? "",
        observaciones: textObservaciones.trim() ?? "",
        codigoMotivoMerito: Number(motivoSeleccion?.value ?? 0),

        puntaje: item.puntaje,
        ptjeFormativo: item.ptjeFormativo,
      };

      const data = await putActualizarRegistroPuntaje(dataEnvio);

      if (data.success) {
        reiniciarData();

        setErrorMessage(data.message);
        setErrorType("aprobado");
        setModalOpen(true);

        if (onAceptar) {
          onAceptar(1);
        }
      } else {
        setErrorMessage(data.message);
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
    } finally {
      setLoading(false);
    }
  }

  function reiniciarData() {
    setTextYear("");
    setTextAula("");
    setTextActividad("");

    setAlumnoSeleccion(null);
    setMotivoSeleccion(null);
    setFechaInicio(null);
    setTextObservaciones("");
  }

  async function ListaPuntajeXMerito() {
    const codigoYear = Number(dataYear?.value ?? 0);
    const codigoLocal = dataLocal?.value.toString() ?? "";

    try {
      setListaPuntXMer([]);
      const data = await getListarPuntajeXMer(codigoYear, codigoLocal);

      if (data.data) {
        const final = data.data.filter((a) => a.codigoCategoria == 1);

        setListaPuntXMer(final);

        let merito = final.find((a) => a.swDefecto);

        if (merito) {
          setPuntXMerSeleccion(merito);
        } else {
          merito = final[0];
          setPuntXMerSeleccion(merito);
        }
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
      setListaPuntXMer([]);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div
        className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b-gray-400 border-b-2">
          <p className="text-gray-700 text-lg font-semibold text-left">
            {disablePermiso
              ? "Consulta registro de puntaje"
              : codigoAccion == 1
              ? "Nuevo registro de puntaje"
              : codigoAccion == 2
              ? "Edición de registro de puntaje: " /*+
                regPuntaje?.*/
              : ""}
          </p>

          {disablePermiso ? (
            ""
          ) : (
            <p className="text-gray-400 mb-2 text-base text-left">
              Ingresar los datos del puntaje. Campos Obligatorios (*)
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
              Aula: <span className="font-extrabold">{textAula}</span>
            </label>
          </div>

          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Actividad: <span className="font-extrabold">{textActividad}</span>
            </label>
          </div>

          {/* Selección de Actividad */}
          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alumno: (*)
            </label>

            <DropdownSearch
              options={listaAlumno}
              value={alumnoSeleccion}
              onChange={setAlumnoSeleccion}
              placeholder="Escribe para buscar..."
              isClearable={false}
              isSearchable={false}
              disabled={codigoAccion == 2 || disablePermiso}
              includeSelectOption={true}
            />
          </div>

          {/* Selección de Tipo Actividad */}
          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Motivo de merito: (*)
            </label>

            <DropdownSearch
              options={listaMotivo}
              value={motivoSeleccion}
              onChange={setMotivoSeleccion}
              placeholder="Escribe para buscar..."
              isClearable={false}
              isSearchable={false}
              disabled={disablePermiso}
              includeSelectOption={true}
            />
          </div>

          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha: (*)
            </label>

            <DatePickerSelect
              value={fechaInicio}
              onChange={setFechaInicio}
              placeholder="Selecciona la fecha de registro"
              minDate={new Date(new Date().getFullYear(), 0, 1)}
              maxDate={new Date(new Date().getFullYear(), 11, 31)}
              disabled={disablePermiso}
            />
          </div>

          {/* Selección de Tipo Periodo */}
          <div className="mb-4 mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observaciones:
            </label>

            <TextInput
              value={textObservaciones}
              onChange={setTextObservaciones}
              placeholder="Descripcion"
              className="col-span-3"
              disabled={disablePermiso}
              allowedChars={/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9 .,\-:_;()/+?¿¡!%]*$/}
              maxLength={500}
              multiline={true}
            />
          </div>
        </div>

        <div className="flex gap-4 justify-center mt-4">
          <button
            onClick={() => {
              if (codigoAccion == 1) {
                postRegistrar();
              } else if (codigoAccion == 2) {
                if (regPuntaje) putActualizar(regPuntaje);
              }
            }}
            className={`px-6 py-2 rounded-lg font-semibold 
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
