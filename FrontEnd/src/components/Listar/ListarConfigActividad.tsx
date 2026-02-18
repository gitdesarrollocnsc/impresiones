import { useEffect, useRef, useState } from "react";
import CustomButton from "../../libreria/componentes/CustomButton";
import { useAuth } from "../../hooks/useAuth";
import DropdownSearch, {
  type OptionType,
} from "../../libreria/componentes/DropdownSearch";
import Table from "../../libreria/componentes/Table";
import EdicionConfigActividad from "../Modal/Edicion/EdicionConfigActividad";
import type {
  GetListaConfigActividadesResponse,
  PutActualizarSwActivoConfigActividades,
} from "../../models/Configuracion";
import {
  getListarCategorias,
  getListarLocal,
  getListarYear,
} from "../../services/GeneralService";
import type {
  GetListaCategoriasResponse,
  GetListaLocalResponse,
  GetListaYearResponse,
} from "../../models/General";
import {
  deleteEliminarConfiguracionActividad,
  getListarConfiguracion,
  putActualizarSwActivoConfiguracion,
} from "../../services/ConfiguracionService";
import { Check, Info, Pencil, Plus, Power, Trash2, X } from "lucide-react";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import { getValidaPermiso } from "../../services/PermisosService";
import { COD_PAGINAS } from "../../config/codigoPagina";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";
import { COD_GRUPO } from "../../utils/CodigoGrupo";

const ListarConfigActividades = () => {
  const { user } = useAuth();
  const registrosPorPagina = 10;

  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [yearSeleccion, setYearSeleccion] = useState<OptionType | null>(null);

  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [localSeleccion, setLocalSeleccion] = useState<OptionType | null>(null);

  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [categoriaSeleccion, setCategoriaSeleccion] =
    useState<OptionType | null>(null);

  const [paginaT, setPaginaT] = useState(1);
  const [loading, setLoading] = useState(false);

  const [isCrearOpen, setIsCrearOpen] = useState(false);
  const [accionModal, setAccionModal] = useState(0);

  const [configuracion, setConfiguracion] =
    useState<GetListaConfigActividadesResponse | null>(null);

  const [configuracionLista, setConfiguracionLista] = useState<
    GetListaConfigActividadesResponse[] | null
  >(null);

  //Seleccionar informacion para el modal Error
  const [errorMessage, setErrorMessage] = useState(""); // ← mensaje del error
  const [modalOpen, setModalOpen] = useState(false); // ← control del modal
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [disablePermiso, setDisablePermiso] = useState(false);

  const primeraCarga = useRef(true);

  const [localModal, setLocalModal] = useState<OptionType | null>(null);
  const [categoriaModal, setCategoriaModal] = useState<OptionType | null>(null);

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [messageC, setMessageC] = useState("");
  const [modalOpenC, setModalOpenC] = useState(false);

  useEffect(() => {
    ListaYear();
    ListaLocal();
    ListaCategoria();

    ValidaPermisos();
  }, [user]);

  useEffect(() => {
    if (!yearSeleccion) return;

    const currentYear = new Date().getFullYear();
    const selectedYear = Number(yearSeleccion.value);

    // Si NO es el año actual → bloquear edición
    if (selectedYear !== currentYear) {
      setDisablePermiso(true);
    } else {
      // Si es el año actual → volver a validar permisos reales
      ValidaPermisos();
    }
  }, [yearSeleccion]);

  useEffect(() => {
    if (yearSeleccion && localSeleccion && categoriaSeleccion) {
      if (primeraCarga.current) {
        primeraCarga.current = false;
        ListaDatos();
        return;
      }

      ListaDatos();
    }
  }, [yearSeleccion, localSeleccion, categoriaSeleccion]);

  async function ValidaPermisos() {
    try {
      const data = await getValidaPermiso(
        user?.codigoCentroCosto,
        COD_PAGINAS.ACTIVIDAD_C,
        Number(user?.codigoGrupo ?? 0)
      );

      if ((data.data?.length ?? 0) <= 0) {
        setDisablePermiso(true);
        setModalOpen(true);
        setErrorType("warning");
        setErrorMessage("No posee permisos para editar");
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
    }
  }

  async function ListaYear() {
    try {
      const data = await getListarYear();

      const yearAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaYearResponse) => ({
          value: a.codigoYear,
          label: a.codigoYear.toString(),
        })
      );

      setListaYear(yearAdaptados);

      const currentYear = new Date().getFullYear();
      const yearActual = yearAdaptados.find((y) => y.value === currentYear);
      setYearSeleccion(yearActual ?? yearAdaptados[0] ?? null);
    } catch (error) {
      console.error("Error al obtener lista año:", error);
      setListaYear([]);
    }
  }

  async function ListaLocal() {
    try {
      const data = await getListarLocal();

      const localAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaLocalResponse) => ({
          value: a.codigoLocal,
          label: a.descripcion,
        })
      );

      setListaLocal(localAdaptados);

      if (
        Number(user?.codigoGrupo ?? -1) == COD_GRUPO.ALUMNO ||
        Number(user?.codigoGrupo ?? -1) == COD_GRUPO.PROFESOR ||
        Number(user?.codigoGrupo ?? -1) == COD_GRUPO.SUBDIRECTOR
      ) {
        setLocalSeleccion(
          localAdaptados.find((e) => e.value == user?.codigoCentroCosto) ?? null
        );
      }
    } catch (error) {
      console.error("Error al obtener lista local:", error);
      setListaLocal([]);
      setLocalSeleccion(null);
    }
  }

  async function ListaCategoria() {
    try {
      const data = await getListarCategorias();

      const categoriasAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaCategoriasResponse) => ({
          value: a.codigoCategoria,
          label: a.nombreCategoria,
        })
      );

      setListaCategoria(categoriasAdaptados);
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaCategoria([]);
    }
  }

  async function ListaDatos() {
    const codigoYear = Number(yearSeleccion?.value ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);

    try {
      setPaginaT(1);
      setConfiguracionLista([]);
      const data = await getListarConfiguracion(
        codigoYear,
        codigoLocal,
        codigoCategoria
      );

      console.log("Pruebadata", data.data);

      if (data.data) {
        setConfiguracionLista(data.data);
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
      setConfiguracionLista([]);
    }
  }

  async function PutActualizarSwActivo(
    data: GetListaConfigActividadesResponse
  ) {
    const dataAct: PutActualizarSwActivoConfigActividades = {
      codigoYear: data.codigoYear,
      codigoActividad: data.codigoActividad,
      codigoCategoria: data.codigoCategoria,
      codigoLocal: data.codigoLocal,
    };

    try {
      setLoading(true);

      const dataResult = await putActualizarSwActivoConfiguracion(dataAct);
      if (dataResult.data?.rpta == 1) {
        setErrorMessage(dataResult.data?.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);

        ListaDatos();
      } else {
        setErrorMessage(dataResult.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage(
        "Error al registrar actividad. Comunicarse con sistemas."
      );
      setErrorType("error");
    } finally {
      setLoading(false);
    }
  }

  function EdicionRegistro(data: GetListaConfigActividadesResponse) {
    setIsCrearOpen(true);
    setAccionModal(2);
    setConfiguracion(data);

    const local = listaLocal.find((e) => e.value == data.codigoLocal);
    const categoria = listaCategoria.find(
      (e) => e.value == data.codigoCategoria
    );

    if (local != undefined) setLocalModal(local);
    if (categoria != undefined) setCategoriaModal(categoria);
  }

  function AbrirModal(codAccion: number) {
    const valLocal = !localSeleccion || Number(localSeleccion?.value ?? 0) <= 0;
    const valCategoria =
      !categoriaSeleccion || Number(categoriaSeleccion?.value ?? 0) <= 0;

    if (valLocal || valCategoria) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valLocal ? "- Seleccione LOCAL\n" : "") +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    setIsCrearOpen(true);
    setAccionModal(codAccion);
  }

  async function EliminarRegistro(dataEdit: GetListaConfigActividadesResponse) {
    const codigoYear = dataEdit.codigoYear;
    const codigoLocal = dataEdit.codigoLocal;
    const codigoCategoria = dataEdit.codigoCategoria;
    const codigoActividad = dataEdit.codigoActividad;

    setLoading(true);

    try {
      const dataAgregadaResult = await deleteEliminarConfiguracionActividad({
        codigoYear: codigoYear,
        codigoLocal: codigoLocal,
        codigoCategoria: codigoCategoria,
        codigoActividad: codigoActividad,
      });
      if (dataAgregadaResult.data?.rpta == 1) {
        setErrorMessage(dataAgregadaResult.data?.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);
        ListaDatos();
      } else {
        setErrorMessage(dataAgregadaResult.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage(
        "Error al eliminar la configuración. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Configuración de Actividades
      </h2>

      {/* Texto mostrando rango y total */}
      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        <CustomButton
          icon={
            <Plus className="w-4 h-auto fill-white font-bold" strokeWidth={6} />
          }
          color="green"
          className="w-auto font-bold"
          onClick={() => {
            AbrirModal(1);
            setLocalModal(localSeleccion);
            setCategoriaModal(categoriaSeleccion);
          }}
          disabled={disablePermiso}
        >
          Crear
        </CustomButton>
        <span>
          Mostrando {(paginaT - 1) * registrosPorPagina + 1}–
          {Math.min(
            paginaT * registrosPorPagina,
            configuracionLista?.length ?? 0
          )}{" "}
          de {configuracionLista?.length ?? 0} actividades
        </span>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4 mt-2">
        <div className="flex flex-col gap-1 p-2 w-full">
          <label className="text-sm font-medium text-slate-700">Año:</label>
          <DropdownSearch
            options={listaYear}
            value={yearSeleccion}
            onChange={setYearSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
          />
        </div>

        <div className="flex flex-col gap-1 p-2 w-full">
          <label className="text-sm font-medium text-slate-700">Local:</label>
          <DropdownSearch
            options={listaLocal}
            value={localSeleccion}
            onChange={setLocalSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
            includeSelectOption={true}
            disabled={
              Number(user?.codigoGrupo ?? -1) == COD_GRUPO.ALUMNO ||
              Number(user?.codigoGrupo ?? -1) == COD_GRUPO.PROFESOR ||
              Number(user?.codigoGrupo ?? -1) == COD_GRUPO.SUBDIRECTOR
            }
          />
        </div>

        <div className="flex flex-col gap-1 p-2 w-full">
          <label className="text-sm font-medium text-slate-700">
            Categoría:
          </label>
          <DropdownSearch
            options={listaCategoria}
            value={categoriaSeleccion}
            onChange={setCategoriaSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
            includeSelectOption={true}
          />
        </div>
      </div>

      {/* Tabla */}
      <Table
        thead={
          <thead>
            <tr>
              <th className="px-4 py-2 text-center font-extrabold">Nro</th>
              {Number(localSeleccion?.value ?? -1) === 0 && (
                <th className="px-4 py-2 text-center font-extrabold">Local</th>
              )}
              {Number(categoriaSeleccion?.value ?? -1) === 0 && (
                <th className="px-4 py-2 text-center font-extrabold">
                  Categoria
                </th>
              )}
              <th className="px-4 py-2 text-center font-extrabold">
                Actividad
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                Tipo de Actividad
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                Competencia
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                MultiPunto
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                Ptje. Selectivo
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                Tipo de Periodo
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Ambito</th>
              <th className="px-4 py-2 text-center font-extrabold">Estado</th>
              <th className="px-4 py-2 text-center font-extrabold">Acción</th>
            </tr>
          </thead>
        }
        data={configuracionLista}
        renderRow={(item, index) => (
          <tr>
            <td className="px-4 py-2 text-center">
              {(paginaT - 1) * registrosPorPagina + index + 1}
            </td>
            {Number(localSeleccion?.value ?? -1) === 0 && (
              <td className="px-4 py-2 text-center">{item.nombreLocal}</td>
            )}
            {Number(categoriaSeleccion?.value ?? -1) === 0 && (
              <td className="px-4 py-2 text-center">{item.nombreCategoria}</td>
            )}
            <td className="px-4 py-2">{item.nombreActividad}</td>
            <td className="px-4 py-2 text-center">
              {item.nombreTipoActividad}
            </td>
            <td className="px-4 py-2 text-center">
              <button>
                {item.swCompetencia ? (
                  <Check className="text-green-500 w-6 h-6"></Check>
                ) : (
                  <X className="text-red-500 w-6 h-6"></X>
                )}
              </button>
            </td>
            <td className="px-4 py-2 text-center">
              <button>
                {item.swMultiPunto ? (
                  <Check className="text-green-500 w-6 h-6"></Check>
                ) : (
                  <X className="text-red-500 w-6 h-6"></X>
                )}
              </button>
            </td>
            <td className="px-4 py-2 text-center">
              <button>
                {item.swPuntajeSelectivo ? (
                  <Check className="text-green-500 w-6 h-6"></Check>
                ) : (
                  <X className="text-red-500 w-6 h-6"></X>
                )}
              </button>
            </td>
            <td className="px-4 py-2 text-center">{item.nombreTipoPeriodo}</td>
            <td className="px-4 py-2 text-center">{item.nombreAmbito}</td>
            <td className="px-4 py-2 text-center">
              <button
                onClick={() => PutActualizarSwActivo(item)}
                disabled={disablePermiso}
                aria-label="Actualizar"
              >
                <TooltipIcon
                  icon={
                    <Power
                      className={`w-6 h-6 ${
                        item.swActivo ? "text-green-500" : "text-gray-400"
                      } ${
                        disablePermiso
                          ? ""
                          : "cursor-pointer hover:scale-110 transition-transform"
                      }`}
                    />
                  }
                  text={item.swActivo ? "Desactivar" : "Activar"}
                />
              </button>
            </td>
            <td className="px-4 py-2 text-center">
              {disablePermiso ? (
                <button
                  title={"Editar" + item.codigoActividad}
                  aria-label="Editar actividad"
                  onClick={() => EdicionRegistro(item)}
                >
                  <TooltipIcon
                    icon={
                      <Info
                        className={`w-5 h-5 text-blue-500 cursor-pointer hover:scale-110 transition-transform`}
                      />
                    }
                    text={"Consultar"}
                  />
                </button>
              ) : (
                <div>
                  <button
                    title={"Editar" + item.codigoActividad}
                    aria-label="Editar actividad"
                    onClick={() => EdicionRegistro(item)}
                  >
                    <TooltipIcon
                      icon={
                        <Pencil
                          className={`w-5 h-5  ${
                            disablePermiso
                              ? "text-gray-400"
                              : "text-blue-500 cursor-pointer hover:scale-110 transition-transform"
                          }`}
                        />
                      }
                      text={"Editar"}
                    />
                  </button>
                  <button
                    title="cancel"
                    className="cursor-pointer"
                    onClick={() => {
                      setPendingAction(() => () => {
                        EliminarRegistro(item);
                      });
                      setMessageC(
                        "¿Seguro que deseas eliminar la configuracion?"
                      );
                      setModalOpenC(true);
                    }}
                  >
                    <TooltipIcon
                      icon={
                        <Trash2
                          className={`w-5 h-5 mx-2 ${
                            disablePermiso
                              ? "text-gray-400"
                              : "text-red-600 cursor-pointer hover:scale-110 transition-transform"
                          }`}
                        />
                      }
                      text={"Eliminar"}
                    />
                  </button>
                </div>
              )}
            </td>
          </tr>
        )}
        pagina={paginaT}
        pageSize={registrosPorPagina}
        totalRegistros={configuracionLista?.length}
        onPageChange={setPaginaT}
        extraRow={<></>}
      />

      {isCrearOpen && (
        <EdicionConfigActividad
          isOpen={isCrearOpen}
          onAceptar={() => {
            ListaDatos();
            setAccionModal(0);
            setCategoriaModal(null);
            setLocalModal(null);
          }}
          onClose={() => {
            setIsCrearOpen(false);
            setAccionModal(0);
            setCategoriaModal(null);
            setLocalModal(null);
          }}
          codigoAccion={accionModal}
          configuracion={configuracion}
          codLocal={localModal}
          codCategoria={categoriaModal}
          disabledPermiso={disablePermiso}
        />
      )}

      <ErrorModal
        message={errorMessage}
        isOpen={modalOpen}
        type={errorType}
        onClose={() => {
          setModalOpen(false);
        }}
      />

      <ConfirmacionModal
        isOpen={modalOpenC}
        message={messageC}
        onAceptar={() => {
          if (pendingAction) pendingAction();
          setPendingAction(null);
          setModalOpenC(false);
        }}
        onClose={() => {
          setPendingAction(null);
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
};

export default ListarConfigActividades;
