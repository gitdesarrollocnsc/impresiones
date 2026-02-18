import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import ErrorModal from "../Mensaje/ErrorModal";
import CheckboxInput from "../../../libreria/componentes/CheckboxInput";
import DropdownSearch, {
  type OptionType,
} from "../../../libreria/componentes/DropdownSearch";
import type {
  GetListaCategoriasResponse,
  GetListaEquiposResponse,
  GetListaIntegrantesXCategoriaResponse,
  GetListaLocalResponse,
} from "../../../models/General";
import {
  getListarCategorias,
  getListarEquipos,
  getListarIntegrantesXCategoria,
  getListarLocal,
  getValidaCapitanCoordinador,
} from "../../../services/GeneralService";
import {
  getObtenerFamilia,
  postRegistrarFamilias,
  putActualizarFamilia,
} from "../../../services/FamiliasService";
import type { GetListaFamiliasResponse } from "../../../models/Familias";
import ConfirmacionModal from "../Mensaje/ConfirmacionModal";
import { COD_GRUPO } from "../../../utils/CodigoGrupo";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAceptar?: (rpta: number) => void;
  local?: string | null;
  categoria?: number | null;
  familia?: number | null;
  dataFamilia?: GetListaFamiliasResponse | null;
  codigoAccion?: number;
  disablePermiso?: boolean;
}

export default function EdicionFamilia({
  isOpen,
  onClose,
  onAceptar,
  local = null,
  categoria = null,
  familia = null,
  dataFamilia = null,
  codigoAccion = 0,
  disablePermiso = false,
}: ModalProps) {
  const { user } = useAuth();

  //Loading
  const [loading, setLoading] = useState(false);

  //Datos Form
  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [localSeleccion, setLocalSeleccion] = useState<OptionType | null>(null);

  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [categoriaSeleccion, setCategoriaSeleccion] =
    useState<OptionType | null>(null);

  const [listaFamilia, setListaFamilia] = useState<OptionType[]>([]);
  const [familiaSeleccion, setFamiliaSeleccion] = useState<OptionType | null>(
    null
  );

  const [listaIntegrante, setListaIntegrante] = useState<OptionType[]>([]);
  const [integranteSeleccion, setIntegranteSeleccion] =
    useState<OptionType | null>(null);

  //Seleccionar informacion para el modal Error
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [messageC, setMessageC] = useState("");
  const [modalOpenC, setModalOpenC] = useState(false);

  const [activo, setActivo] = useState(false);
  const [disableActivo, setDisableActivo] = useState(false);
  const [disableLocal, setDisableLocal] = useState(false);
  const [disableCategoria, setDisableCategoria] = useState(false);
  const [disableIntegrante, setDisableIntegrante] = useState(false);

  const hasInitialized = useRef(false);
  const hasInitializedInt = useRef(true);

  const handleCloseModal = () => {
    setCategoriaSeleccion(null);
    setLocalSeleccion(null);
    setFamiliaSeleccion(null);
    setIntegranteSeleccion(null);
    onClose?.();
  };

  useEffect(() => {
    const ejecutarFlujo = async () => {
      await ListaCategoria();
      await ListaLocal();
      await ListaFamilia();
    };

    ejecutarFlujo();
  }, [user]);

  useEffect(() => {
    if (
      !hasInitialized.current &&
      listaLocal.length > 0 &&
      listaCategoria.length > 0 &&
      listaFamilia.length > 0
    ) {
      if (codigoAccion === 1) {
        setActivo(true);
        setDisableActivo(true);
        hasInitialized.current = true;
      } else if (codigoAccion === 2) {
        setDisableCategoria(true);
        setDisableLocal(true);
        setDisableIntegrante(true);
        ObtenerIntegrante(
          dataFamilia?.codigoIntegrante ?? "",
          dataFamilia?.codigoYear ?? 0
        );
      }
    }
  }, [listaLocal, listaCategoria, listaFamilia, codigoAccion, dataFamilia]);

  useEffect(() => {
    if (localSeleccion && categoriaSeleccion) ListaIntegrantesXCategorias();
  }, [categoriaSeleccion, localSeleccion]);

  async function ListaLocal() {
    try {
      const data = await getListarLocal();

      const localAdaptados: OptionType[] = (data.data ?? [])
        .filter((a: GetListaLocalResponse) => Number(a.codigoLocal ?? 0) > 0)
        .map((a: GetListaLocalResponse) => ({
          value: a.codigoLocal,
          label: a.descripcion,
        }));

      setListaLocal(localAdaptados);
      if (codigoAccion == 1) {
        const dataLocal = localAdaptados.find((e) => e.value == local);
        if (dataLocal) setLocalSeleccion(dataLocal);
        else setLocalSeleccion(null);
      }

      if (
        Number(user?.codigoGrupo ?? -1) == COD_GRUPO.ALUMNO ||
        Number(user?.codigoGrupo ?? -1) == COD_GRUPO.PROFESOR ||
        Number(user?.codigoGrupo ?? -1) == COD_GRUPO.SUBDIRECTOR
      ) {
        setLocalSeleccion(
          localAdaptados.find((e) => e.value == user?.codigoCentroCosto) ?? null
        );
      }

      return localAdaptados;
    } catch (error) {
      console.error("Error al obtener lista local:", error);
      setListaLocal([]);
      setLocalSeleccion(null);
      return [];
    }
  }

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

      if (codigoAccion == 1) {
        const datacategoria = categoriasAdaptados.find(
          (e) => e.value == categoria
        );
        if (datacategoria) setCategoriaSeleccion(datacategoria);
        else setCategoriaSeleccion(null);
      }

      return categoriasAdaptados;
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaCategoria([]);
      return [];
    }
  }

  async function ListaFamilia() {
    try {
      const data = await getListarEquipos();

      // Filtrar solo codigoequipo > 0
      const familiaAdaptados: OptionType[] = (data.data ?? [])
        .filter((a: GetListaEquiposResponse) => a.codigoEquipo > 0)
        .map((a: GetListaEquiposResponse) => ({
          value: a.codigoEquipo,
          label: a.simbolo,
          valorextra1: a.color,
        }));

      setListaFamilia(familiaAdaptados);

      if (codigoAccion == 1) {
        const dataFam = familiaAdaptados.find((e) => e.value == familia);
        if (dataFam) setFamiliaSeleccion(dataFam);
        else setFamiliaSeleccion(null);
      }

      return familiaAdaptados;
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaFamilia([]);
      return [];
    }
  }

  async function ListaIntegrantesXCategorias() {
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);

    let year = 0;
    let codigoIntegrante = "";
    const local = localSeleccion?.value.toString() ?? "";

    if (codigoAccion == 1) {
      year = new Date().getFullYear();
      codigoIntegrante = "";
    } else {
      year = dataFamilia?.codigoYear ?? 0;
      codigoIntegrante = dataFamilia?.codigoIntegrante ?? "";
    }

    if (codigoCategoria > 0) {
      try {
        const data = await getListarIntegrantesXCategoria(
          codigoCategoria,
          year,
          local,
          codigoIntegrante
        );

        const integrantesAdaptados: OptionType[] = (data.data ?? []).map(
          (a: GetListaIntegrantesXCategoriaResponse) => ({
            value: a.codigoIntegrante,
            label: a.nombreIntegrante,
          })
        );

        setListaIntegrante(integrantesAdaptados);

        if (codigoAccion == 2 && hasInitializedInt.current) {
          const integrante = integrantesAdaptados.find(
            (e) => e.value == dataFamilia?.codigoIntegrante
          );
          if (integrante) setIntegranteSeleccion(integrante);

          hasInitializedInt.current = false;
        }

        return integrantesAdaptados; // ✅ ← esto es crucial
      } catch (error) {
        console.error("Error al obtener lista categorías:", error);
        setListaIntegrante([]);
        return []; // devuelve vacío si hay error
      }
    }
  }

  async function ValidaCapitanCoordinador() {
    const codigoIntegranteS = integranteSeleccion?.value.toString() ?? "";
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);
    const codigoFamilia = Number(familiaSeleccion?.value ?? 0);

    const valLocal = !codigoLocal || Number(codigoLocal ?? 0) <= 0;
    const valCategoria = !codigoCategoria || codigoCategoria <= 0;
    const valEquipo = !codigoFamilia || codigoFamilia <= 0;
    const valIntegrante = !codigoIntegranteS || codigoIntegranteS == "";

    if (valLocal || valCategoria || valEquipo || valIntegrante) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valLocal ? "- Seleccione LOCAL\n" : "") +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valEquipo ? "- Seleccione EQUIPO o FAMILIA\n" : "") +
        (valIntegrante ? "- Seleccione INTEGRANTE\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      const data = await getValidaCapitanCoordinador(
        codigoIntegranteS,
        dataFamilia?.codigoYear ?? 0
      );

      if (data.data?.rpta != 1) {
        setMessageC(data.message ?? "");
        setModalOpenC(true);
        return;
      } else {
        ActualizarIntegrante();
      }
    } catch (error) {
      setErrorMessage("Error al registrar cita. Comunicarse con sistemas.");
      setErrorType("error");
      setModalOpen(true);
      return;
    }
  }

  async function RegistrarIntegrante() {
    const codigoIntegranteS = integranteSeleccion?.value.toString() ?? "";
    const codigoYear = new Date().getFullYear();
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);
    const codigoEquipo = Number(familiaSeleccion?.value ?? 0);

    const valLocal = !codigoLocal || Number(codigoLocal ?? 0) <= 0;
    const valCategoria = !codigoCategoria || codigoCategoria <= 0;
    const valEquipo = !codigoEquipo || codigoEquipo <= 0;
    const valIntegrante = !codigoIntegranteS || codigoIntegranteS == "";

    if (valLocal || valCategoria || valEquipo || valIntegrante) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valLocal ? "- Seleccione LOCAL\n" : "") +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valEquipo ? "- Seleccione EQUIPO o FAMILIA\n" : "") +
        (valIntegrante ? "- Seleccione INTEGRANTE\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      setLoading(true);

      const dataAgregadaResult = await postRegistrarFamilias({
        codigoIntegrante: codigoIntegranteS,
        codigoYear,
        codigoLocal,
        codigoCategoria,
        codigoEquipo,
      });

      if (dataAgregadaResult.data?.rpta == 1) {
        setErrorMessage(dataAgregadaResult.data?.mensaje ?? "");
        setErrorType("aprobado");
        setModalOpen(true);

        setCategoriaSeleccion(null);
        setLocalSeleccion(null);
        setFamiliaSeleccion(null);
        setIntegranteSeleccion(null);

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
      setErrorMessage("Error al registrar cita. Comunicarse con sistemas.");
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function ActualizarIntegrante() {
    const codigoIntegranteS = integranteSeleccion?.value.toString() ?? "";
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);
    const codigoFamilia = Number(familiaSeleccion?.value ?? 0);

    const swActividad = activo;

    const valLocal = !codigoLocal || Number(codigoLocal ?? 0) <= 0;
    const valCategoria = !codigoCategoria || codigoCategoria <= 0;
    const valEquipo = !codigoFamilia || codigoFamilia <= 0;
    const valIntegrante = !codigoIntegranteS || codigoIntegranteS == "";

    if (valLocal || valCategoria || valEquipo || valIntegrante) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valLocal ? "- Seleccione LOCAL\n" : "") +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valEquipo ? "- Seleccione EQUIPO o FAMILIA\n" : "") +
        (valIntegrante ? "- Seleccione INTEGRANTE\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    try {
      setLoading(true);

      const dataAgregadaResult = await putActualizarFamilia({
        codigoIntegrante: codigoIntegranteS,
        codigoLocal,
        codigoCategoria,
        codigoFamilia,
        swActivo: swActividad,
        codigoYear: dataFamilia?.codigoYear ?? 0,
      });

      if (dataAgregadaResult.data?.rpta == 1) {
        setCategoriaSeleccion(null);
        setLocalSeleccion(null);
        setFamiliaSeleccion(null);
        setIntegranteSeleccion(null);

        setErrorMessage(dataAgregadaResult.data?.mensaje ?? "");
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
      setErrorMessage("Error al registrar cita. Comunicarse con sistemas.");
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function ObtenerIntegrante(
    codigoIntegrante: string,
    codigoYear: number
  ) {
    try {
      const data = await getObtenerFamilia(codigoIntegrante, codigoYear);

      if (data.data) {
        const categoria = listaCategoria.find(
          (e) => e.value == data.data?.codigoCategoria
        );
        if (categoria) setCategoriaSeleccion(categoria);

        const local = listaLocal.find((e) => e.value == data.data?.codigoLocal);
        if (local) setLocalSeleccion(local);

        const familia = listaFamilia.find(
          (e) => e.value == data.data?.codigoEquipo
        );
        if (familia) setFamiliaSeleccion(familia);

        setActivo(data.data?.swActivo);
      }
    } catch (error) {
      console.error("Error al obtener integrante:", error);
    } finally {
      hasInitialized.current = true;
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
              ? "Consulta Integrante"
              : codigoAccion == 1
              ? "Nuevo integrante"
              : codigoAccion == 2
              ? "Edición de integrante"
              : ""}
          </p>

          {disablePermiso ? (
            ""
          ) : (
            <p className="text-gray-400 mb-2 text-base text-left">
              Ingresar los datos del integrante. Campos Obligatorios (*)
            </p>
          )}
        </div>

        {/* Selección de Local */}
        <div className="mb-4 mt-3">
          <label
            htmlFor="alumno-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Local: (*)
          </label>

          <DropdownSearch
            options={listaLocal}
            value={localSeleccion}
            isSearchable={false}
            isClearable={false}
            onChange={setLocalSeleccion}
            placeholder="Seleccione una opción"
            disabled={
              disablePermiso ||
              disableLocal ||
              Number(user?.codigoGrupo ?? -1) == COD_GRUPO.ALUMNO ||
              Number(user?.codigoGrupo ?? -1) == COD_GRUPO.PROFESOR ||
              Number(user?.codigoGrupo ?? -1) == COD_GRUPO.SUBDIRECTOR
            }
            includeSelectOption={true}
          />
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
            isSearchable={false}
            isClearable={false}
            onChange={setCategoriaSeleccion}
            placeholder="Seleccione una opción"
            disabled={disablePermiso || disableCategoria}
            includeSelectOption={true}
          />
        </div>

        {/* Selección de Familia */}
        <div className="mb-4 mt-3">
          <label
            htmlFor="alumno-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Familia o Equipo: (*)
          </label>

          <DropdownSearch
            options={listaFamilia}
            value={familiaSeleccion}
            onChange={setFamiliaSeleccion}
            isSearchable={false}
            isClearable={false}
            placeholder="Seleccione una opción"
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

          <DropdownSearch
            options={listaIntegrante}
            value={integranteSeleccion}
            onChange={setIntegranteSeleccion}
            placeholder="Escriba para buscar..."
            disabled={disablePermiso || disableIntegrante}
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
                RegistrarIntegrante();
              } else if (codigoAccion == 2) {
                ValidaCapitanCoordinador();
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

      <ConfirmacionModal
        isOpen={modalOpenC}
        message={messageC}
        onAceptar={() => {
          ActualizarIntegrante();
          setModalOpenC(false);
        }}
        onClose={() => {
          setModalOpenC(false);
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
