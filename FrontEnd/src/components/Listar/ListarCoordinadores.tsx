import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { OptionType } from "../../libreria/componentes/DropdownSearch";
import {
  type GetListarCoordinadorResponse,
  type PostRegistrarCoordinador,
  type PutActualizarCoordinador,
  type PutActualizarSwActivoCoordinador,
} from "../../models/Coordinadores";
import DropdownSearch from "../../libreria/componentes/DropdownSearch";
import Table from "../../libreria/componentes/Table";
import { Pencil, Power, Printer, Save, Trash2, X } from "lucide-react";
import {
  getListarCategorias,
  getListarCoordIntegrantesXCatXFam,
  getListarEquipos,
  getListarGrado,
  getListarLocal,
  getListarYear,
} from "../../services/GeneralService";
import type {
  GetListaCategoriasResponse,
  GetListaEquiposResponse,
  GetListaGradoResponse,
  GetListaIntegrantesXCategoriaResponse,
  GetListaLocalResponse,
  GetListaYearResponse,
} from "../../models/General";
import {
  deleteEliminarCoordinador,
  getListarCoordinador,
  postRegistrarCoordinador,
  putActualizarCoordinador,
  putActualizarSwActivoCoordinador,
} from "../../services/CoordinadorService";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import logo from "../../assets/img/logo-carmelitas.jpg";
import { generarPDFCoordinador } from "../../utils/generarPDF";
import { COD_PAGINAS } from "../../config/codigoPagina";
import { getValidaPermiso } from "../../services/PermisosService";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";

const ListarMantenimientoCoordinadores = () => {
  const { user } = useAuth();
  const registrosPorPagina = 10;

  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [yearSeleccion, setYearSeleccion] = useState<OptionType | null>(null);

  const [paginaT, setPaginaT] = useState(1);
  const [loading, setLoading] = useState(false);

  const [coordinadorLista, setCoordinadorLista] = useState<
    GetListarCoordinadorResponse[]
  >([]);

  //Extra Row
  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [listaFamilia, setListaFamilia] = useState<OptionType[]>([]);
  const [listaGradoN, setListaGradoN] = useState<OptionType[]>([]);

  const [listaIntegrante, setListaIntegrante] = useState<OptionType[]>([]);
  const [integranteSeleccion, setIntegranteSeleccion] =
    useState<OptionType | null>(null);

  /**
   * Agregar Registro
   */
  const [nuevoLocal, setNuevoLocal] = useState<OptionType | null>(null);
  const [nuevoGrado, setNuevoGrado] = useState<OptionType | null>(null);
  const [nuevaCategoria, setNuevaCategoria] = useState<OptionType | null>(null);
  const [nuevaFamilia, setNuevaFamilia] = useState<OptionType | null>(null);

  const [modoEdicion, setModoEdicion] = useState<string | null>(null); // codigoIntegrante o ID

  //Seleccionar informacion para el modal Error
  const [errorMessage, setErrorMessage] = useState(""); // ← mensaje del error
  const [modalOpen, setModalOpen] = useState(false); // ← control del modal
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [disablePermiso, setDisablePermiso] = useState(false);

  const [editIntegrante, setEditIntegrante] = useState<OptionType | null>(null);

  const [listaEditIntegrante, setListaEditIntegrante] = useState<OptionType[]>(
    []
  );

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [messageC, setMessageC] = useState("");
  const [modalOpenC, setModalOpenC] = useState(false);

  useEffect(() => {
    ListaYear();

    ListaLocal();
    ListaCategoria();
    ListaFamilia();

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
    if (yearSeleccion) {
      ListaDatos();
    }
  }, [yearSeleccion]);

  useEffect(() => {
    setNuevaFamilia(null);

    if (nuevoLocal) {
      if (nuevoLocal.value.toString() == "03") {
        setNuevaCategoria(
          listaCategoria.find((e) => Number(e.value ?? 0) == 2) ?? null
        );
      }

      if (
        nuevoLocal.value.toString() == "01" ||
        nuevoLocal.value.toString() == "02"
      ) {
        setNuevaCategoria(
          listaCategoria.find((e) => Number(e.value ?? 0) == 1) ?? null
        );
      }
    }
  }, [nuevoLocal]);

  useEffect(() => {
    if (
      Number(nuevaCategoria?.value ?? -1) != -1 &&
      Number(nuevaFamilia?.value ?? -1) != -1 &&
      Number(nuevoLocal?.value ?? -1) != -1 &&
      Number(nuevoGrado?.value ?? -1) != -1
    ) {
      ListaIntegrantesXCatXFam();
    } else {
      setListaIntegrante([]);
      setIntegranteSeleccion(null);
    }
  }, [nuevaCategoria, nuevaFamilia, nuevoLocal, nuevoGrado]);

  useEffect(() => {
    setNuevoGrado(null);
    if (nuevoLocal) {
      if (Number(nuevoLocal?.value ?? -1) != -1) {
        ListarGrado(nuevoLocal.value.toString() ?? "");
      }
    }
    if (Number(nuevoLocal?.value ?? -1) == -1) {
      setNuevaCategoria(null);
      setListaGradoN([]);
    }
  }, [nuevoLocal]);

  async function ValidaPermisos() {
    try {
      const data = await getValidaPermiso(
        user?.codigoCentroCosto,
        COD_PAGINAS.COORDINADOR,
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
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaCategoria([]);
    }
  }

  async function ListaFamilia() {
    try {
      const data = await getListarEquipos();

      const familiaAdaptados: OptionType[] = (data.data ?? [])
        .filter((a: GetListaEquiposResponse) => a.codigoEquipo > 0)
        .map((a: GetListaEquiposResponse) => ({
          value: a.codigoEquipo,
          label: a.simbolo,
          valorextra1: a.color,
        }));

      setListaFamilia(familiaAdaptados);
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaFamilia([]);
    }
  }

  async function ListarGrado(codLocal: string) {
    try {
      const data = await getListarGrado(codLocal);

      const gradoAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaGradoResponse) => ({
          value: a.codigoGrado,
          label: a.nombreGrado,
        })
      );

      setListaGradoN(gradoAdaptados);
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaGradoN([]);
    }
  }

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
    } catch (error) {
      console.error("Error al obtener lista local:", error);
      setListaLocal([]);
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

  async function ListaIntegrantesXCatXFam() {
    const codigoCategoria = Number(nuevaCategoria?.value ?? 0);
    const codigoFamilia = Number(nuevaFamilia?.value ?? 0);
    const codigolocal = nuevoLocal?.value.toString() ?? "";
    const currentYear = new Date().getFullYear().toString();

    if (codigoCategoria > 0 && codigoFamilia > 0) {
      try {
        setIntegranteSeleccion(null);
        setListaIntegrante([]);

        const data = await getListarCoordIntegrantesXCatXFam(
          codigoCategoria,
          codigoFamilia,
          codigolocal,
          Number(currentYear),
          ""
        );

        const integrantesAdaptados: OptionType[] = (data.data ?? []).map(
          (a: GetListaIntegrantesXCategoriaResponse) => ({
            value: a.codigoIntegrante,
            label: a.nombreIntegrante,
          })
        );

        setListaIntegrante(integrantesAdaptados);
      } catch (error) {
        console.error("Error al obtener lista categorías:", error);
        setListaIntegrante([]);
      }
    }
  }

  async function ListaIntegrantesXCatXFamEdit(
    dataCoordinador: GetListarCoordinadorResponse
  ) {
    if (
      dataCoordinador.codigoCategoria > 0 &&
      dataCoordinador.codigoEquipo > 0
    ) {
      try {
        setIntegranteSeleccion(null);
        setListaIntegrante([]);

        const data = await getListarCoordIntegrantesXCatXFam(
          dataCoordinador.codigoCategoria,
          dataCoordinador.codigoEquipo,
          dataCoordinador.codigoLocal,
          Number(dataCoordinador.codigoYear),
          dataCoordinador.codigoIntegrante
        );

        const integrantesAdaptados: OptionType[] = (data.data ?? []).map(
          (a: GetListaIntegrantesXCategoriaResponse) => ({
            value: a.codigoIntegrante,
            label: a.nombreIntegrante,
          })
        );

        setListaEditIntegrante(integrantesAdaptados);
        setEditIntegrante(
          integrantesAdaptados.find(
            (f) => f.value == dataCoordinador.codigoIntegrante
          ) ?? null
        );
      } catch (error) {
        console.error("Error al obtener lista categorías:", error);
        setListaEditIntegrante([]);
      }
    }
  }

  async function ListaDatos() {
    const year = Number(yearSeleccion?.value ?? 0);

    try {
      setPaginaT(1);
      setCoordinadorLista([]);
      const data = await getListarCoordinador(year);
      if (data.data) {
        setCoordinadorLista(data.data);
      } else {
        setCoordinadorLista([]);
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
      setCoordinadorLista([]);
    }
  }

  async function GuardarEdicion(dataCoordinador: GetListarCoordinadorResponse) {
    if (!editIntegrante) return;

    const integrante = editIntegrante.value.toString();

    const valIntegrante = !integrante || integrante == "";

    if (valIntegrante) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valIntegrante ? "- Seleccione COORDINADOR\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    const data: PutActualizarCoordinador = {
      codigoIntegrante: dataCoordinador.codigoIntegrante ?? "",
      codigoYear: dataCoordinador.codigoYear,
      codigoLocal: dataCoordinador.codigoLocal,
      codigoEquipo: dataCoordinador.codigoEquipo,
      codigoCategoria: dataCoordinador.codigoCategoria,
      swActivo: dataCoordinador.swActivo,
      codigoIntegranteNuevo: integrante ?? "",
    };

    try {
      setLoading(true);

      const result = await putActualizarCoordinador(data);
      if (result.data?.rpta == 1) {
        ListaDatos();
        setModoEdicion(null);
        setEditIntegrante(null);
      }
    } catch (error) {
      console.log("Error al guardar edición:", error);
    } finally {
      setLoading(false);
    }
  }

  async function RegistrarCoordinador() {
    const codigoIntegrante = integranteSeleccion?.value.toString() ?? "";
    const codigoYear = new Date().getFullYear();
    const codigoLocal = nuevoLocal?.value.toString() ?? "";
    const codigoGrado = Number(nuevoGrado?.value ?? 0);
    const codigoCategoria = Number(nuevaCategoria?.value ?? 0);
    const codigoEquipo = Number(nuevaFamilia?.value ?? 0);

    const valLocal = !codigoLocal || Number(codigoLocal ?? 0) <= 0;
    const valGrado = Number(nuevoGrado?.value ?? -1) <= -1;
    const valCategoria = !codigoCategoria || codigoCategoria <= 0;
    const valEquipo = !codigoEquipo || codigoEquipo <= 0;
    const valIntegrante = !codigoIntegrante || codigoIntegrante == "";

    if (valLocal || valGrado || valCategoria || valEquipo || valIntegrante) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valLocal ? "- Seleccione LOCAL\n" : "") +
        (valGrado ? "- Seleccione GRADO\n" : "") +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valEquipo ? "- Seleccione FAMILIA\n" : "") +
        (valIntegrante ? "- Seleccione COORDINADOR\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    const data: PostRegistrarCoordinador = {
      codigoIntegrante: codigoIntegrante,
      codigoYear: codigoYear,
      codigoLocal: codigoLocal,
      codigoCategoria: codigoCategoria,
      codigoEquipo: codigoEquipo,
      swActivo: true,
      codigoGrado: codigoGrado,
    };

    try {
      setLoading(true);

      const dataAgregadaResult = await postRegistrarCoordinador(data);
      if (dataAgregadaResult.data?.rpta == 1) {
        setErrorMessage(dataAgregadaResult.data.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);

        setNuevoLocal(null);
        setNuevoGrado(null);
        setNuevaCategoria(null);
        setNuevaFamilia(null);
        setIntegranteSeleccion(null);
        setListaIntegrante([]);

        ListaDatos();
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

  async function putSwActividad(data: GetListarCoordinadorResponse) {
    const dataAct: PutActualizarSwActivoCoordinador = {
      codigoIntegrante: data.codigoIntegrante,
      codigoYear: data.codigoYear,
    };

    try {
      setLoading(true);

      const dataResult = await putActualizarSwActivoCoordinador(dataAct);

      if (dataResult.data?.rpta == 1) {
        setErrorMessage(dataResult.data.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);

        ListaDatos();
        if (nuevaCategoria && nuevaFamilia && nuevoLocal) {
          ListaIntegrantesXCatXFam();
        }
      } else {
        setErrorMessage(dataResult.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage(
        "Error al actualizar coordinador. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function EliminarRegistro(dataEdit: GetListarCoordinadorResponse) {
    const codigoIntegrante = dataEdit.codigoIntegrante;
    const codigoYear = dataEdit.codigoYear;

    setLoading(true);

    try {
      const dataAgregadaResult = await deleteEliminarCoordinador({
        codigoIntegrante: codigoIntegrante,
        codigoYear: codigoYear,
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
        "Error al eliminar coordinador. Comunicarse con sistemas."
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
        Mantenimiento de Coordinadores
      </h2>

      {/* Texto mostrando rango y total */}
      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        <span></span>
        <span>
          Mostrando {(paginaT - 1) * registrosPorPagina + 1}–
          {Math.min(paginaT * registrosPorPagina, coordinadorLista.length ?? 0)}{" "}
          de {coordinadorLista.length ?? 0} Coordinadores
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
      </div>

      <Table
        thead={
          <thead>
            <tr>
              <th className="px-4 py-2 text-center font-extrabold">Nro</th>
              <th className="px-4 py-2 text-center font-extrabold">Local</th>
              <th className="px-4 py-2 text-center font-extrabold">Grado</th>
              <th className="px-4 py-2 text-center font-extrabold">
                Categoría
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Familia</th>
              <th className="px-4 py-2 text-center font-extrabold">
                Coordinador
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Estado</th>
              <th className="px-4 py-2 text-center font-extrabold">Acción</th>
            </tr>
          </thead>
        }
        data={coordinadorLista}
        renderRow={(item, index) =>
          modoEdicion === item.codigoIntegrante ? (
            <>
              <td className="px-4 text-center py-2">
                {(paginaT - 1) * registrosPorPagina + index + 1}
              </td>

              <td className="px-4 py-2">{item.nombreLocal}</td>
              <td className="px-4 py-2">{item.nombreGrado}</td>
              <td className="px-4 py-2">{item.nombreCategoria}</td>
              <td className="px-4 py-2">{item.nombreEquipo}</td>
              <td className="px-4 py-2">
                <DropdownSearch
                  options={listaEditIntegrante}
                  value={editIntegrante}
                  onChange={(v) => setEditIntegrante(v ?? null)}
                  isClearable={false}
                  isSearchable={false}
                  disabled={disablePermiso}
                />
              </td>
              <td className="px-4 py-2 text-center">
                <button>
                  {item.swActivo ? (
                    <Power className="text-green-500 w-6 h-6 hover:scale-110 transition-transform"></Power>
                  ) : (
                    <Power className="text-gray-400 w-6 h-6 hover:scale-110 transition-transform"></Power>
                  )}
                </button>
              </td>
              <td className="text-center px-4 py-2">
                <button
                  title="save"
                  className="cursor-pointer"
                  aria-label="Guardar"
                  onClick={() => GuardarEdicion(item)}
                  disabled={disablePermiso}
                >
                  <TooltipIcon
                    icon={
                      <Save className="text-green-600 hover:scale-110 transition-transform mx-2" />
                    }
                    text={"Guardar"}
                  />
                </button>
                <button
                  title="cancel"
                  className="cursor-pointer"
                  aria-label="Cancel"
                  onClick={() => {
                    setModoEdicion(null);
                  }}
                  disabled={disablePermiso}
                >
                  <TooltipIcon
                    icon={
                      <X className="text-red-600 hover:scale-110 transition-transform mx-2" />
                    }
                    text={"Cancelar"}
                  />
                </button>
              </td>
            </>
          ) : (
            <>
              <td className="px-4 py-2 text-center">
                {(paginaT - 1) * registrosPorPagina + index + 1}
              </td>

              <td className="px-4 py-2 text-center">{item.nombreLocal}</td>
              <td className="px-4 py-2 text-center">{item.nombreGrado}</td>
              <td className="px-4 py-2 text-center">{item.nombreCategoria}</td>
              <td className="px-4 py-2 text-center">{item.nombreEquipo}</td>
              <td className="px-4 py-2">{item.nombreIntegrante}</td>
              <td className="px-4 py-2 text-center">
                <button
                  onClick={() => {
                    putSwActividad(item);
                  }}
                  disabled={disablePermiso}
                  aria-label="Estado"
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

              <td className="text-center px-4 py-2">
                <div>
                  <button
                    title="Editar"
                    aria-label="Editar"
                    onClick={() => {
                      setModoEdicion(item.codigoIntegrante);
                      ListaIntegrantesXCatXFamEdit(item);
                    }}
                    disabled={disablePermiso}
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
                        "¿Seguro que deseas eliminar el coordinador?"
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
              </td>
            </>
          )
        }
        pagina={paginaT}
        pageSize={registrosPorPagina}
        totalRegistros={coordinadorLista.length}
        onPageChange={setPaginaT}
        extraRow={
          <>
            <td className="px-4 py-2 text-center text-gray-500">–</td>
            <td className="px-4 py-2">
              <DropdownSearch
                options={listaLocal}
                value={nuevoLocal}
                onChange={(val) => setNuevoLocal(val ?? null)}
                isClearable={false}
                isSearchable={false}
                placeholder="Seleccione"
                className="w-full"
                disabled={modoEdicion != null || disablePermiso}
                includeSelectOption={true}
              />
            </td>
            <td className="px-4 py-2">
              <DropdownSearch
                options={listaGradoN}
                value={nuevoGrado}
                onChange={(val) => setNuevoGrado(val ?? null)}
                isClearable={false}
                isSearchable={false}
                placeholder="Seleccione"
                className="w-full"
                disabled={modoEdicion != null || disablePermiso}
                includeSelectOption={true}
              />
            </td>
            <td className="px-4 py-2">
              <DropdownSearch
                options={listaCategoria}
                value={nuevaCategoria}
                onChange={(val) => setNuevaCategoria(val ?? null)}
                isClearable={false}
                isSearchable={false}
                placeholder="Seleccione"
                className="w-full"
                disabled={
                  modoEdicion != null ||
                  disablePermiso ||
                  nuevoLocal?.value.toString() == "03" ||
                  nuevoLocal?.value.toString() == "01" ||
                  nuevoLocal?.value.toString() == "02"
                }
                includeSelectOption={true}
              />
            </td>
            <td className="px-4 py-2">
              <DropdownSearch
                options={listaFamilia}
                value={nuevaFamilia}
                onChange={(val) => setNuevaFamilia(val ?? null)}
                isClearable={false}
                isSearchable={false}
                placeholder="Seleccione"
                className="w-full"
                disabled={modoEdicion != null || disablePermiso}
                includeSelectOption={true}
              />
            </td>
            <td className="px-4 py-2">
              <DropdownSearch
                options={listaIntegrante}
                value={integranteSeleccion}
                onChange={(val) => setIntegranteSeleccion(val ?? null)}
                placeholder="Seleccione"
                className="w-full"
                disabled={modoEdicion != null || disablePermiso}
              />
            </td>
            <td className="px-4 py-2 text-center text-gray-500">–</td>
            <td className="px-4 py-2 text-center">
              <button
                title="save"
                aria-label="Guardar"
                onClick={RegistrarCoordinador}
                className=" p-2 rounded-full transition"
                disabled={modoEdicion != null || disablePermiso}
              >
                <Save
                  className={` ${
                    modoEdicion != null || disablePermiso
                      ? "text-gray-400"
                      : "text-black cursor-pointer hover:scale-110 transition-transform"
                  }`}
                />
              </button>
            </td>
          </>
        }
      />

      <button
        className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 p-4 rounded-full shadow-lg flex items-center justify-center transition-all hover:cursor-pointer"
        title="Imprimir"
        aria-label="Imprimir"
        onClick={() =>
          generarPDFCoordinador(
            coordinadorLista,
            logo,
            user?.nombreUsuario ?? "Usuario"
          )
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

export default ListarMantenimientoCoordinadores;
