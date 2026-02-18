import { useEffect, useRef, useState } from "react";
import DropdownSearch, {
  type OptionType,
} from "../../libreria/componentes/DropdownSearch";
import Table from "../../libreria/componentes/Table";
import CustomButton from "../../libreria/componentes/CustomButton";
import {
  FileText,
  Info,
  Pencil,
  Plus,
  Power,
  Printer,
  Trash2,
} from "lucide-react";
import {
  getListaFamiliaTipoBusqueda,
  getListarCategorias,
  getListarEquipos,
  getListarLocal,
  getListarYear,
} from "../../services/GeneralService";
import type {
  GetListaCategoriasResponse,
  GetListaEquiposResponse,
  GetListaFamiliaTipoBusqueda,
  GetListaLocalResponse,
  GetListaYearResponse,
} from "../../models/General";
import type { GetListaFamiliasResponse } from "../../models/Familias";
import { useAuth } from "../../hooks/useAuth";
import EdicionFamilia from "../Modal/Edicion/EdicionFamilia";
import {
  deleteEliminarFamilia,
  getListarFamilias,
  putSwActivoFamilia,
} from "../../services/FamiliasService";
import { getValidaPermiso } from "../../services/PermisosService";
import { COD_PAGINAS } from "../../config/codigoPagina";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import { generarPDFFamilias } from "../../utils/generarPDF";
import logo from "../../assets/img/logo-carmelitas.jpg";
import TextInput from "../../libreria/componentes/TextInput";
import { generarExcelFamilias } from "../../utils/generarExcel";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";
import { COD_GRUPO } from "../../utils/CodigoGrupo";

const ListarFamilias = () => {
  const { user } = useAuth();

  const [paginaT, setPaginaT] = useState(1);
  const registrosPorPagina = 10;

  const [familias, setFamilias] = useState<GetListaFamiliasResponse[]>([]);
  const [familiasSel, setFamiliasSel] =
    useState<GetListaFamiliasResponse | null>(null);

  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [yearSeleccion, setYearSeleccion] = useState<OptionType | null>(null);

  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [localSeleccion, setLocalSeleccion] = useState<OptionType | null>(null);

  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [categoriaSeleccion, setCategoriaSeleccion] =
    useState<OptionType | null>(null);

  const [listaFamilia, setListaFamilia] = useState<OptionType[]>([]);
  const [familiaSeleccion, setFamiliaSeleccion] = useState<OptionType | null>(
    null
  );

  const [textNombre, setTextNombre] = useState<string>("");

  const [listaBusqueda, setListaBusqueda] = useState<OptionType[]>([]);
  const [busquedaSeleccion, setBusquedaSeleccion] = useState<OptionType | null>(
    null
  );

  const [isCrearOpen, setIsCrearOpen] = useState(false);

  const [accionModal, setAccionModal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState(""); // mensaje del error
  const [modalOpen, setModalOpen] = useState(false); // control del modal
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [disablePermiso, setDisablePermiso] = useState(false);

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [messageC, setMessageC] = useState("");
  const [modalOpenC, setModalOpenC] = useState(false);

  useEffect(() => {
    ListaYear();
    ListaLocal();
    ListaCategoria();
    ListaFamilia();
    ListaFamiliaTipoBusqueda();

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
    if (
      yearSeleccion &&
      localSeleccion &&
      categoriaSeleccion &&
      familiaSeleccion
    ) {
      ListaDatos();
    }
  }, [yearSeleccion, localSeleccion, categoriaSeleccion, familiaSeleccion]);

  let timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Limpiar timer previo
    if (timerRef.current) clearTimeout(timerRef.current);

    // Crear nuevo timer de 5s

    if (
      yearSeleccion &&
      localSeleccion &&
      categoriaSeleccion &&
      familiaSeleccion
    ) {
      ListaDatos();
    }

    /*
    timerRef.current = setTimeout(() => {
      
    }, 2000);
    */

    // Cleanup del effect
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [textNombre, busquedaSeleccion]);

  async function ValidaPermisos() {
    try {
      const data = await getValidaPermiso(
        user?.codigoCentroCosto,
        COD_PAGINAS.FAMILIA,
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
          valorextra1: a.swDefecto ? "1" : "0",
        })
      );

      setListaCategoria(categoriasAdaptados);

      const dataDefecto = categoriasAdaptados.find((e) => e.valorextra1 == "1");

      if (dataDefecto) {
        setCategoriaSeleccion(dataDefecto);
      }
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaCategoria([]);
    }
  }

  async function ListaFamiliaTipoBusqueda() {
    try {
      const data = await getListaFamiliaTipoBusqueda();

      const tipBusquedaAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaFamiliaTipoBusqueda) => ({
          value: a.codigoBusqueda,
          label: a.nombreBusqueda,
        })
      );

      setListaBusqueda(tipBusquedaAdaptados);
      setBusquedaSeleccion(tipBusquedaAdaptados[0]);
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaBusqueda([]);
    }
  }

  async function ListaFamilia() {
    try {
      const data = await getListarEquipos();

      const familiaAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaEquiposResponse) => ({
          value: a.codigoEquipo,
          label: a.simbolo,
          valorextra1: a.color,
        })
      );

      setListaFamilia(familiaAdaptados);
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaFamilia([]);
    }
  }

  async function ListaDatos() {
    const codigoYear = Number(yearSeleccion?.value ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);
    const codigoFamilia = Number(familiaSeleccion?.value ?? 0);
    const codigoBusqueda = Number(busquedaSeleccion?.value ?? 0);
    const nombreBusqueda = textNombre ?? "";

    if (codigoYear == -1) {
      setFamilias([]);
      return;
    }
    if (codigoLocal == "-1") {
      setFamilias([]);
      return;
    }
    if (codigoCategoria == -1) {
      setFamilias([]);
      return;
    }
    if (codigoFamilia == -1) {
      setFamilias([]);
      return;
    }

    try {
      setPaginaT(1);
      setFamilias([]);
      const data = await getListarFamilias(
        codigoYear,
        codigoLocal,
        codigoCategoria,
        codigoFamilia,
        codigoBusqueda,
        nombreBusqueda
      );

      if (data.data) {
        setFamilias(data.data);
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
    }
  }

  function EdicionRegistro(data: GetListaFamiliasResponse) {
    setFamiliasSel(data);
    setAccionModal(2);
    setIsCrearOpen(true);
  }

  async function putSwActivo(data: GetListaFamiliasResponse) {
    try {
      setLoading(true);

      const dataAgregadaResult = await putSwActivoFamilia(
        data.codigoIntegrante,
        data.codigoYear
      );

      if (dataAgregadaResult.data?.rpta == 1) {
        setErrorMessage(dataAgregadaResult.data.mensaje ?? "");
        setErrorType("aprobado");
        setModalOpen(true);

        ListaDatos();
      }
    } catch (error) {
      setErrorMessage(
        "Error al actualizar el integrante. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function EliminarRegistro(dataEdit: GetListaFamiliasResponse) {
    const codigoIntegrante = dataEdit.codigoIntegrante;

    try {
      setLoading(true);
      const dataAgregadaResult = await deleteEliminarFamilia({
        codigoIntegrante: codigoIntegrante,
      });

      if (dataAgregadaResult?.data?.rpta == 1) {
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
        "Error al eliminar integrante. Comunicarse con sistemas."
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
        Mantenimiento de Integrantes de Familias
      </h2>

      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        <div className="grid grid-cols-2 gap-3">
          <CustomButton
            icon={<Plus className="w-4 h-auto fill-white" strokeWidth={6} />}
            color="green"
            className="w-auto font-bold"
            onClick={() => {
              setIsCrearOpen(true);
              setAccionModal(1);
            }}
            disabled={disablePermiso}
            tooltip="Crear"
          >
            Crear
          </CustomButton>
          <CustomButton
            icon={<FileText className="w-4 h-auto" strokeWidth={2} />}
            color="blue"
            className="w-auto font-bold"
            onClick={() => {
              generarExcelFamilias(familias, user?.nombreUsuario ?? "");
            }}
            tooltip="Excel"
          >
            Excel
          </CustomButton>
        </div>

        <span>
          Mostrando {(paginaT - 1) * registrosPorPagina + 1}–
          {Math.min(paginaT * registrosPorPagina, familias?.length ?? 0)} de{" "}
          {familias?.length ?? 0} Integrantes
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4 mt-2">
        {/* Año */}
        <div className="flex flex-col gap-1 w-full">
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

        {/* Local */}
        <div className="flex flex-col gap-1 w-full">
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

        {/* Categoría */}
        <div className="flex flex-col gap-1 w-full">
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

        {/* Familia */}
        <div className="flex flex-col gap-1 w-full">
          <label className="text-sm font-medium text-slate-700">Familia:</label>
          <DropdownSearch
            options={listaFamilia}
            value={familiaSeleccion}
            onChange={setFamiliaSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
            includeSelectOption={true}
          />
        </div>

        {/* Buscar → fila completa */}
        <div className="flex flex-col gap-1 w-full col-span-2 lg:col-span-2">
          <label className="text-sm font-medium text-slate-700">Buscar:</label>
          <TextInput
            value={textNombre}
            onChange={setTextNombre}
            placeholder="Descripción"
            allowedChars={/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü_-]*$/}
          />
        </div>

        {/* Búsqueda por → fila completa */}
        <div className="flex flex-col gap-1 w-full col-span-2 lg:col-span-2">
          <label className="text-sm font-medium text-slate-700">
            Búsqueda por:
          </label>
          <DropdownSearch
            options={listaBusqueda}
            value={busquedaSeleccion}
            onChange={setBusquedaSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
          />
        </div>
      </div>

      <Table
        thead={
          <thead>
            <tr>
              <th className="px-4 py-2 text-center font-extrabold">Nro</th>
              <th className="px-4 py-2 text-center font-extrabold">Local</th>
              <th className="px-4 py-2 text-center font-extrabold">
                Categoría
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Familia</th>
              <th className="px-4 py-2 text-center font-extrabold">
                Integrante
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Año</th>
              <th className="px-4 py-2 text-center font-extrabold">Estado</th>
              <th className="px-4 py-2 text-center font-extrabold">Acción</th>
            </tr>
          </thead>
        }
        data={familias}
        renderRow={(item, index) => (
          <>
            <td className="px-4 py-2 text-center">
              {(paginaT - 1) * registrosPorPagina + index + 1}
            </td>

            <td className="px-4 py-2 text-center">{item.nombreLocal}</td>
            <td className="px-4 py-2 text-center">{item.nombreCategoria}</td>
            <td className="px-4 py-2 text-center">{item.nombreFamilia}</td>
            <td className="px-4 py-2">{item.nombreIntegrante}</td>
            <td className="px-4 py-2 text-center">{item.codigoYear}</td>
            <td className="px-4 py-2 text-center">
              <button
                onClick={() => putSwActivo(item)}
                disabled={disablePermiso}
                aria-label="Activo"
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
                  title={"Editar" + item.codigoIntegrante}
                  onClick={() => EdicionRegistro(item)}
                  aria-label="Consulta"
                >
                  <TooltipIcon
                    icon={
                      <Info
                        className={`w-5 h-5 text-blue-500 cursor-pointer hover:scale-110 transition-transform `}
                      />
                    }
                    text={"Consultar"}
                  />
                </button>
              ) : (
                <div>
                  <button
                    title={"Editar" + item.codigoIntegrante}
                    onClick={() => EdicionRegistro(item)}
                    aria-label="Editar"
                  >
                    <TooltipIcon
                      icon={
                        <Pencil
                          className={`w-5 h-5 text-blue-500 cursor-pointer hover:scale-110 transition-transform `}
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
                      setMessageC("¿Seguro que deseas eliminar al integrante?");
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
          </>
        )}
        pagina={paginaT}
        pageSize={registrosPorPagina}
        totalRegistros={familias.length}
        onPageChange={setPaginaT}
        extraRow={<></>}
      />

      {isCrearOpen && (
        <EdicionFamilia
          isOpen={isCrearOpen}
          onAceptar={(data) => {
            if (data == 1) {
              ListaDatos();
            }
          }}
          onClose={() => {
            setIsCrearOpen(false);
            setAccionModal(0);
          }}
          local={localSeleccion?.value.toString() ?? ""}
          categoria={Number(categoriaSeleccion?.value ?? 0)}
          familia={Number(familiaSeleccion?.value ?? 0)}
          codigoAccion={accionModal}
          dataFamilia={familiasSel}
          disablePermiso={disablePermiso}
        />
      )}

      <button
        className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 p-4 rounded-full shadow-lg flex items-center justify-center transition-all hover:cursor-pointer"
        title="Imprimir"
        onClick={() =>
          generarPDFFamilias(familias, logo, user?.nombreUsuario ?? "Usuario")
        }
      >
        <Printer className="w-6 h-6 text-white" />
      </button>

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

export default ListarFamilias;
