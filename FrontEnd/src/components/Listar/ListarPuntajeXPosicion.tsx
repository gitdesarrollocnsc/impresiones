import { useEffect, useState } from "react";
import type { OptionType } from "../../libreria/componentes/DropdownSearch";
import { Pencil, Printer, Save, Trash, Trash2, X } from "lucide-react";
import DropdownSearch from "../../libreria/componentes/DropdownSearch";
import Table from "../../libreria/componentes/Table";
import { useAuth } from "../../hooks/useAuth";
import type { GetListarPuntajeXPosicionesResponse } from "../../models/PuntajeXPosicion";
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
import TextInput from "../../libreria/componentes/TextInput";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import {
  deleteEliminarPuntajXMer,
  deleteEliminarPuntajXPos,
  getListarPuntajeXPos,
  postRegistrarPuntajXPos,
  putActualizarPuntajXPos,
} from "../../services/PuntajeService";
import { COD_PAGINAS } from "../../config/codigoPagina";
import { getValidaPermiso } from "../../services/PermisosService";
import logo from "../../assets/img/logo-carmelitas.jpg";
import { generarPDFPuntajeXPosicion } from "../../utils/generarPDF";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";

const ListarPuntajeXPosicion = () => {
  const { user } = useAuth();

  const [pagina, setPagina] = useState(1);
  const registrosPorPagina = 10;

  const [listaPuntXPos, setListaPuntXPos] = useState<
    GetListarPuntajeXPosicionesResponse[]
  >([]);

  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [yearSeleccion, setYearSeleccion] = useState<OptionType | null>(null);

  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [localSeleccion, setLocalSeleccion] = useState<OptionType | null>(null);

  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [categoriaSeleccion, setCategoriaSeleccion] =
    useState<OptionType | null>(null);

  const [puntj, setPuntj] = useState<string>("");
  const [puntjForm, setPuntjForm] = useState<string>("");

  //Seleccionar informacion para el modal Error
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [loading, setLoading] = useState(false);

  const [modoEdicion, setModoEdicion] = useState<string | null>(null);
  const [editPuntajeForm, setEditPuntajeForm] = useState<string>("");
  const [editPuntaje, setEditPuntaje] = useState<string>("");

  const [disablePermiso, setDisablePermiso] = useState(false);

  const [disablePF, setDisablePF] = useState(false);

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
      ListaDatos();
    }
  }, [yearSeleccion, localSeleccion, categoriaSeleccion]);

  useEffect(() => {
    if (categoriaSeleccion) {
      if (Number(categoriaSeleccion.value ?? 0) != 1) {
        setDisablePF(true);
        setPuntjForm("0");
      } else {
        setDisablePF(false);
        setPuntjForm("");
      }
    }
  }, [categoriaSeleccion]);

  useEffect(() => {
    setPuntjForm("");
  }, [modoEdicion]);

  async function ValidaPermisos() {
    try {
      const data = await getValidaPermiso(
        user?.codigoCentroCosto,
        COD_PAGINAS.PUNTAJE,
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
    } catch (error) {
      console.error("Error al obtener lista local:", error);
      setListaLocal([]);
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

  async function RegistrarPuntaje() {
    const puntaje = Number(puntj);
    const puntajeFormativo = Number(puntjForm);
    const codigoUsuario = Number(user?.codigoUsuario ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);

    const valLocal = !codigoLocal || Number(codigoLocal ?? -1) <= 0;
    const valCategoria = !codigoCategoria || Number(codigoCategoria ?? -1) <= 0;
    const valPuntaje = !puntaje || puntaje <= 0 || !Number.isInteger(puntaje);
    const valPuntajeForm =
      puntajeFormativo === null ||
      puntajeFormativo === undefined ||
      !Number.isInteger(Number(puntajeFormativo));

    if (valLocal || valCategoria || valPuntaje || valPuntajeForm) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valLocal ? "- Seleccione LOCAL\n" : "") +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valPuntaje ? "- Ingresar PUNTAJE\n" : "") +
        (valPuntajeForm ? "- Ingresar PUNTAJE FORMATIVO\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    setLoading(true);

    try {
      const dataAgregadaResult = await postRegistrarPuntajXPos({
        codigoLocal: codigoLocal,
        codigoCategoria: codigoCategoria,
        puntaje: puntaje,
        puntajeFormativo: puntajeFormativo,
        codigoUsuario: codigoUsuario,
      });
      if (dataAgregadaResult.data?.rpta == 1) {
        setErrorMessage(dataAgregadaResult.data.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);

        setPuntjForm("");
        setPuntj("");

        ListaDatos();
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

  async function GuardarEdicion(dataEdit: GetListarPuntajeXPosicionesResponse) {
    const codigoYear = dataEdit.codigoYear;
    const codigoLocal = dataEdit.codigoLocal ?? "";
    const codigoCategoria = Number(dataEdit.codigoCategoria ?? 0);
    const orden = Number(dataEdit.orden ?? 0);
    const puntaje = Number(editPuntaje);
    const puntajeFormativo = Number(editPuntajeForm);

    const valPuntaje = !puntaje || puntaje <= 0 || !Number.isInteger(puntaje);
    const valPuntajeForm =
      !puntajeFormativo || !Number.isInteger(puntajeFormativo);

    if (valPuntaje || valPuntajeForm) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valPuntaje ? "- Ingresar PUNTAJE\n" : "") +
        (valPuntajeForm ? "- Ingresar PUNTAJE FORMATIVO\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    setLoading(true);

    try {
      const dataAgregadaResult = await putActualizarPuntajXPos({
        codigoYear: codigoYear,
        codigoLocal: codigoLocal,
        codigoCategoria: codigoCategoria,
        orden: orden,
        puntaje: puntaje,
        puntajeFormativo: puntajeFormativo,
      });
      if (dataAgregadaResult.data?.rpta == 1) {
        setModoEdicion(null);
        setEditPuntaje("");
        setEditPuntajeForm("");

        setErrorMessage(dataAgregadaResult.data.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);
        ListaDatos();
      } else {
        setErrorMessage(
          dataAgregadaResult.message ??
            "Fallo inesperado del sistema, no se registro puntaje"
        );
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage("Error al registrar puntaje. Comunicarse con sistemas.");
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function EliminarRegistro(
    dataEdit: GetListarPuntajeXPosicionesResponse
  ) {
    const codigoYear = dataEdit.codigoYear;
    const codigoLocal = dataEdit.codigoLocal ?? "";
    const codigoCategoria = Number(dataEdit.codigoCategoria ?? 0);
    const orden = Number(dataEdit.orden ?? 0);

    setLoading(true);

    try {
      const dataAgregadaResult = await deleteEliminarPuntajXPos({
        codigoYear: codigoYear,
        codigoLocal: codigoLocal,
        codigoCategoria: codigoCategoria,
        orden: orden,
      });
      if (dataAgregadaResult.data?.rpta == 1) {
        setModoEdicion(null);
        setEditPuntaje("");
        setEditPuntajeForm("");

        setErrorMessage(dataAgregadaResult.data.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);
        ListaDatos();
      } else {
        setErrorMessage(
          dataAgregadaResult.message ??
            "Fallo inesperado del sistema, no se registro puntaje"
        );
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage("Error al registrar puntaje. Comunicarse con sistemas.");
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function ListaDatos() {
    const codigoYear = Number(yearSeleccion?.value ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);

    try {
      setPagina(1);
      setListaPuntXPos([]);
      const data = await getListarPuntajeXPos(
        codigoYear,
        codigoLocal,
        codigoCategoria
      );

      if (data.data) {
        setListaPuntXPos(data.data);
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
      setListaPuntXPos([]);
    }
  }

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Configuración de Puntaje por Posiciones
      </h2>

      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        <span></span>
        <span>
          Mostrando {(pagina - 1) * registrosPorPagina + 1}–
          {Math.min(pagina * registrosPorPagina, listaPuntXPos?.length ?? 0)} de{" "}
          {listaPuntXPos?.length ?? 0} Registros
        </span>
      </div>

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

      <Table
        thead={
          <thead>
            <tr>
              <th className="px-4 py-2 text-center font-extrabold">Puesto</th>
              {Number(localSeleccion?.value ?? -1) === 0 && (
                <th className="px-4 py-2 text-center font-extrabold">Local</th>
              )}
              {Number(categoriaSeleccion?.value ?? -1) === 0 && (
                <th className="px-4 py-2 text-center font-extrabold">
                  Categoria
                </th>
              )}
              <th className="px-4 py-2 text-center font-extrabold">Puntaje</th>
              <th className="px-4 py-2 text-center font-extrabold">
                Puntaje Formativo
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Acción</th>
            </tr>
          </thead>
        }
        data={listaPuntXPos}
        renderRow={(item, index) =>
          modoEdicion === index.toString() ? (
            <>
              <td className="px-4 py-2 text-center">{item.orden}</td>
              {Number(localSeleccion?.value ?? -1) === 0 && (
                <td className="px-4 py-2 text-center">{item.nombreLocal}</td>
              )}
              {Number(categoriaSeleccion?.value ?? -1) === 0 && (
                <td className="px-4 py-2 text-center">
                  {item.nombreCategoria}
                </td>
              )}
              <td className="px-4 py-2">
                <TextInput
                  value={editPuntaje}
                  onChange={setEditPuntaje}
                  className="w-full text-center"
                  allowedChars="0-9"
                  type="text"
                  min={0}
                  max={1000}
                />
              </td>
              <td className="px-4 py-2">
                <TextInput
                  value={editPuntajeForm}
                  onChange={setEditPuntajeForm}
                  className="w-full text-center"
                  allowedChars="0-9"
                  type="text"
                  min={0}
                  max={1000}
                  disabled={
                    Number(item.codigoCategoria ?? 0) != 1 ? true : false
                  }
                />
              </td>
              <td className="text-center px-4 py-2">
                <button
                  title="save"
                  className="cursor-pointer"
                  onClick={() => GuardarEdicion(item)}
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
                  onClick={() => {
                    setModoEdicion(null);
                  }}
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
              <td className="px-4 py-2 text-center">{item.orden}</td>
              {Number(localSeleccion?.value ?? -1) === 0 && (
                <td className="px-4 py-2 text-center">{item.nombreLocal}</td>
              )}
              {Number(categoriaSeleccion?.value ?? -1) === 0 && (
                <td className="px-4 py-2 text-center">
                  {item.nombreCategoria}
                </td>
              )}
              <td className="px-4 py-2 text-center">{item.puntaje}</td>
              <td className="px-4 py-2 text-center">
                {item.puntajeFormativo == "0" ? "-" : item.puntajeFormativo}
              </td>
              <td className="px-4 py-2 text-center">
                <button
                  title={"Editar " + (index + 2)}
                  onClick={() => {
                    setModoEdicion(index.toString());
                    setEditPuntaje(item.puntaje);
                    setEditPuntajeForm(item.puntajeFormativo);
                  }}
                  disabled={disablePermiso}
                >
                  <TooltipIcon
                    icon={
                      <Pencil
                        className={`w-5 h-5 ${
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
                  onClick={() => {
                    setPendingAction(() => () => {
                      EliminarRegistro(item);
                      setPuntj("");
                      setPuntjForm("");
                    });
                    setMessageC("¿Seguro que deseas eliminar el puntaje?");
                    setModalOpenC(true);
                  }}
                  disabled={disablePermiso}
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
              </td>
            </>
          )
        }
        pagina={pagina}
        pageSize={registrosPorPagina}
        totalRegistros={listaPuntXPos.length}
        onPageChange={setPagina}
        extraRow={
          <>
            <td className="px-4 py-2 text-center text-gray-500">–</td>
            {Number(localSeleccion?.value ?? -1) === 0 && (
              <td className="px-4 py-2 text-center">-</td>
            )}
            {Number(categoriaSeleccion?.value ?? -1) === 0 && (
              <td className="px-4 py-2 text-center">-</td>
            )}
            <td className="px-4 py-2">
              <TextInput
                value={puntj}
                onChange={setPuntj}
                className="w-full text-center"
                disabled={modoEdicion != null || disablePermiso}
                allowedChars="0-9"
                type="text"
                min={0}
                max={1000}
              />
            </td>
            <td className="px-4 py-2">
              <TextInput
                value={puntjForm}
                onChange={setPuntjForm}
                className="w-full text-center"
                disabled={modoEdicion != null || disablePF || disablePermiso}
                allowedChars="0-9"
                type="text"
                min={0}
                max={1000}
              />
            </td>
            <td className="px-4 py-2 text-center">
              <button
                title="save"
                onClick={RegistrarPuntaje}
                className="p-2 rounded-full transition"
                disabled={modoEdicion != null || disablePermiso}
              >
                <TooltipIcon
                  icon={
                    <Save
                      className={` ${
                        modoEdicion != null || disablePermiso
                          ? "text-gray-400"
                          : "text-black cursor-pointer hover:scale-110 transition-transform"
                      }`}
                    />
                  }
                  text={"Guardar"}
                />
              </button>
            </td>
          </>
        }
      />

      <button
        className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 p-4 rounded-full shadow-lg flex items-center justify-center transition-all hover:cursor-pointer"
        title="Imprimir"
        onClick={() => {
          generarPDFPuntajeXPosicion(
            listaPuntXPos,
            logo,
            user?.nombreUsuario ?? "Usuario"
          );
        }}
      >
        <TooltipIcon
          icon={<Printer className="w-6 h-6 text-white" />}
          text={"PDF"}
        />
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
          if (pendingAction) pendingAction(); // Ejecuta lo que estaba guardado
          setPendingAction(null); // Limpia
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

export default ListarPuntajeXPosicion;
