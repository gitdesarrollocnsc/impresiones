import React, { useEffect, useState } from "react";
import DropdownSearch, {
  type OptionType,
} from "../../libreria/componentes/DropdownSearch";
import Table from "../../libreria/componentes/Table";
import { Check, Pencil, Printer, Save, Trash, Trash2, X } from "lucide-react";
import type {
  DeleteEliminarPuntajeXMerito,
  GetListarPuntajeXMeritoResponse,
  PostRegistrarPuntajeXMerito,
  PutActualizarPuntajeXMerito,
} from "../../models/PuntajeXMerito";
import type {
  GetListaCategoriasResponse,
  GetListaLocalResponse,
  GetListaYearResponse,
} from "../../models/General";
import {
  getListarCategorias,
  getListarLocal,
  getListarYear,
} from "../../services/GeneralService";
import { useAuth } from "../../hooks/useAuth";
import TextInput from "../../libreria/componentes/TextInput";
import CheckboxInput from "../../libreria/componentes/CheckboxInput";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import {
  deleteEliminarPuntajXMer,
  getListarPuntajeXMer,
  postRegistrarPuntajXMer,
  putActualizarPuntajXMer,
  validaSwDefectoPuntajeXMerito,
} from "../../services/PuntajeService";
import { COD_PAGINAS } from "../../config/codigoPagina";
import { getValidaPermiso } from "../../services/PermisosService";
import { generarPDFPuntajeXMerito } from "../../utils/generarPDF";
import logo from "../../assets/img/logo-carmelitas.jpg";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";

const ListarPuntajeXMerito: React.FC = () => {
  const { user } = useAuth();

  const [pagina, setPagina] = useState(1);
  const registrosPorPagina = 10;

  const [listaPuntXMerito, setListaPuntXMerito] = useState<
    GetListarPuntajeXMeritoResponse[]
  >([]);

  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [yearSeleccion, setYearSeleccion] = useState<OptionType | null>(null);

  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [localSeleccion, setLocalSeleccion] = useState<OptionType | null>(null);

  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [nuevaCategoria, setNuevaCategoria] = useState<OptionType | null>(null);

  const [modoEdicion, setModoEdicion] = useState<string | null>(null);
  const [puntajeEdit, setPuntajeEdit] = useState<string>("");
  const [puntajeFormativoEdit, setPuntajeFormativoEdit] = useState<string>("");
  const [editCategoria, setEditCategoria] = useState<OptionType | null>(null);
  const [swDefectEdit, setSwDefectEdit] = useState<boolean>(false);

  //Seleccionar informacion para el modal Error
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [puntj, setPuntj] = useState<string>("");
  const [puntjFormativo, setPuntjFormativo] = useState<string>("");
  const [swDefectNuevo, setSwDefectNuevo] = useState<boolean>(false);

  const [loading, setLoading] = useState(false);

  const [disablePermiso, setDisablePermiso] = useState(false);
  const [disablePF, setDisablePF] = useState(false);
  const [disablePFE, setDisablePFE] = useState(false);

  const [disableSwDefectNuevo, setDisableSwDefectNuevo] =
    useState<boolean>(false);

  const [disableSwDefectEdit, setDisableSwDefectEdit] =
    useState<boolean>(false);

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
    if (yearSeleccion && localSeleccion) {
      ListaDatos();
    }
  }, [yearSeleccion, localSeleccion]);

  useEffect(() => {
    if (nuevaCategoria) {
      if (Number(nuevaCategoria.value ?? 0) != 1) {
        setDisablePF(true);
        setPuntjFormativo("0");
      } else {
        setDisablePF(false);
        setPuntjFormativo("");
      }

      setPuntj("");
    }
  }, [nuevaCategoria]);

  useEffect(() => {
    if (nuevaCategoria && yearSeleccion && localSeleccion) {
      if (
        Number(nuevaCategoria.value ?? 0) > 0 &&
        Number(localSeleccion.value ?? 0) > 0
      ) {
        const year = Number(yearSeleccion.value ?? 0);
        const local = localSeleccion.value.toString() ?? "00";
        const categoria = Number(nuevaCategoria.value ?? 0);

        SwDefectoValida(year, categoria, local, 1);
      }
    }
  }, [nuevaCategoria, localSeleccion]);

  useEffect(() => {
    setPuntjFormativo("");
    setNuevaCategoria(null);
  }, [modoEdicion]);

  useEffect(() => {
    if (editCategoria) {
      if (Number(editCategoria.value ?? 0) != 1) {
        setDisablePFE(true);
        setPuntajeFormativoEdit("0");
      } else {
        setDisablePFE(false);
      }
    }
  }, [editCategoria]);

  useEffect(() => {
    if (Number(localSeleccion?.value ?? 0) <= 0) {
      setDisableSwDefectNuevo(true);
    }
  }, [localSeleccion]);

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

      console.log("dataerwfepruebdata", localAdaptados);

      setListaLocal(localAdaptados);
    } catch (error) {
      console.error("Error al obtener lista local:", error);
      setListaLocal([]);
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

  async function ListaDatos() {
    const codigoYear = Number(yearSeleccion?.value ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";

    try {
      setPagina(1);
      setListaPuntXMerito([]);
      const data = await getListarPuntajeXMer(codigoYear, codigoLocal);

      if (data.data) {
        setListaPuntXMerito(data.data);
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
      setListaPuntXMerito([]);
    }
  }

  async function GuardarEdicion(registro: GetListarPuntajeXMeritoResponse) {
    const puntaje = Number(puntajeEdit);
    const puntajeFormativo = Number(puntajeFormativoEdit);
    const categoria = Number(editCategoria?.value);
    const swDefecto = swDefectEdit;

    const valCategoria = !categoria || categoria == 0;
    const valPuntaje = !puntaje || puntaje <= 0;
    const valPuntajeForm = puntajeFormativo == null;

    if (valCategoria || valPuntaje || valPuntajeForm) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valPuntaje ? "- Ingresar PUNTAJE\n" : "") +
        (valPuntajeForm ? "- Ingresar PUNTAJE FORMATIVO\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    const data: PutActualizarPuntajeXMerito = {
      codigoLocal: registro.codigoLocal,
      codigoCategoria: categoria,
      puntaje: Number(puntaje ?? 0),
      puntajeFormativo: Number(puntajeFormativo ?? 0),
      codigoYear: registro.codigoYear,
      orden: registro.orden,
      swDefecto: swDefecto,
    };

    try {
      setLoading(true);
      const result = await putActualizarPuntajXMer(data);

      if (result.data?.rpta === 1) {
        ListaDatos();

        setModoEdicion(null);
        setPuntajeEdit("");
        setPuntajeFormativoEdit("");
        setSwDefectEdit(false);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }

  async function RegistrarPuntaje() {
    const puntaje = Number(puntj);
    const puntajeFormativo = Number(puntjFormativo);
    const categoria = Number(nuevaCategoria?.value);

    const valLocal = !localSeleccion || Number(localSeleccion.value ?? 0) <= 0;
    const valCategoria =
      !categoria ||
      categoria == 0 ||
      !nuevaCategoria ||
      Number(nuevaCategoria.value ?? -1) == -1;
    const valPuntaje = !puntaje || puntaje <= 0;

    if (valCategoria || valPuntaje || valLocal) {
      const mensajeError =
        "Complete los campos Obligatorios:\n" +
        (valLocal ? "- Seleccione LOCAL\n" : "") +
        (valCategoria ? "- Seleccione CATEGORIA\n" : "") +
        (valPuntaje ? "- Ingresar PUNTAJE\n" : "");

      setErrorMessage(mensajeError);
      setErrorType("warning");
      setModalOpen(true);
      return;
    }

    const data: PostRegistrarPuntajeXMerito = {
      codigoYear: new Date().getFullYear(),
      codigoLocal: localSeleccion?.value.toString() ?? "",
      codigoCategoria: Number(nuevaCategoria?.value ?? 0),
      puntaje: Number(puntj ?? 0),
      swDefecto: swDefectNuevo,
      puntajeFormativo: Number(puntajeFormativo ?? 0),
      codigoUsuario: user?.codigoUsuario ?? 0,
    };

    try {
      setLoading(true);
      const result = await postRegistrarPuntajXMer(data);

      if (result.data?.rpta == 1) {
        ListaDatos();
        setModoEdicion(null);
        setPuntj("");
        setPuntjFormativo("");
        setSwDefectNuevo(false);
        setNuevaCategoria(null);
      } else {
        setErrorMessage(result.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      console.log("Error al guardar edición:", error);
      setErrorMessage("Error al realizar el registro de puntaje");
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function EliminarRegistro(registro: GetListarPuntajeXMeritoResponse) {
    const data: DeleteEliminarPuntajeXMerito = {
      codigoLocal: registro.codigoLocal,
      codigoCategoria: registro.codigoCategoria,
      codigoYear: registro.codigoYear,
      orden: registro.orden,
    };

    try {
      setLoading(true);
      const result = await deleteEliminarPuntajXMer(data);

      if (result.data?.rpta == 1) {
        ListaDatos();

        setModoEdicion(null);
        setPuntajeEdit("");
        setPuntajeFormativoEdit("");
        setSwDefectEdit(false);
      } else {
        setErrorMessage(result.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage("Error al momento de eliminar registro");
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function SwDefectoValida(
    codigoYear: number,
    codigoCategoria: number,
    codigoLocal: string,
    tipoEdicion: Number
  ) {
    try {
      const data = await validaSwDefectoPuntajeXMerito(
        codigoYear,
        codigoCategoria,
        codigoLocal
      );

      if (tipoEdicion == 1) {
        if ((data.data?.length ?? 0) > 0) {
          setDisableSwDefectNuevo(true);
          setSwDefectNuevo(false);
        } else {
          setDisableSwDefectNuevo(false);
        }
      } else {
        if ((data.data?.length ?? 0) > 0) {
          setDisableSwDefectEdit(true);
        } else {
          setDisableSwDefectEdit(false);
        }
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
    }
  }

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Configuración de Puntaje por Merito
      </h2>

      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        <span></span>
        <span>
          Mostrando {(pagina - 1) * registrosPorPagina + 1}–
          {Math.min(pagina * registrosPorPagina, listaPuntXMerito?.length ?? 0)}{" "}
          de {listaPuntXMerito?.length ?? 0} Registros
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
      </div>

      <Table
        thead={
          <thead>
            <tr>
              <th className="px-4 py-2 text-center font-extrabold">
                Categoría
              </th>
              {Number(localSeleccion?.value ?? -1) === 0 && (
                <th className="px-4 py-2 text-center font-extrabold">Local</th>
              )}
              <th className="px-4 py-2 text-center font-extrabold">Puntaje</th>

              <th className="px-4 py-2 text-center font-extrabold">
                SwDefecto
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                Puntaje Formativo
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Acción</th>
            </tr>
          </thead>
        }
        data={listaPuntXMerito}
        renderRow={(item, index) =>
          modoEdicion === index.toString() ? (
            <>
              <td className="px-4 py-2 text-center">{item.nombreCategoria}</td>
              {Number(localSeleccion?.value ?? -1) === 0 && (
                <td className="px-4 py-2 text-center">{item.nombreLocal}</td>
              )}
              <td className="px-4 py-2 text-center">
                <TextInput
                  value={puntajeEdit}
                  onChange={setPuntajeEdit}
                  className="w-full text-center"
                  allowedChars="0-9"
                  type="number"
                  min={0}
                  max={1000}
                />
              </td>

              <td className="px-4 py-2 text-center">
                <div>
                  <CheckboxInput
                    checked={swDefectEdit}
                    onChange={setSwDefectEdit}
                    disabled={disableSwDefectEdit || disablePermiso}
                  />
                </div>
              </td>
              <td className="px-4 py-2 text-center">
                <TextInput
                  value={puntajeFormativoEdit}
                  onChange={setPuntajeFormativoEdit}
                  disabled={disablePFE || disablePermiso}
                  className="w-full text-center"
                  allowedChars="0-9"
                  type="number"
                  min={0}
                  max={1000}
                />
              </td>
              <td className="text-center px-4 py-2">
                <button
                  title="save"
                  className="cursor-pointer"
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
                  onClick={() => {
                    setModoEdicion(null);
                    setEditCategoria(null);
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
              <td className="px-4 py-2 text-center">{item.nombreCategoria}</td>
              {Number(localSeleccion?.value ?? -1) === 0 && (
                <td className="px-4 py-2 text-center">{item.nombreLocal}</td>
              )}
              <td className="px-4 py-2 text-center">{item.puntaje}</td>

              <td className="px-4 py-2 text-center">
                <button>
                  {item.swDefecto ? (
                    <Check className="text-green-500 w-6 h-6" />
                  ) : (
                    <X className="text-red-500 w-6 h-6" />
                  )}
                </button>
              </td>
              <td className="px-4 py-2 text-center">
                {item.puntajeFormativo == "0" ? "-" : item.puntajeFormativo}
              </td>

              <td className="text-center px-4 py-2">
                <button
                  title="Editar"
                  onClick={() => {
                    setModoEdicion(index.toString());
                    setEditCategoria(
                      listaCategoria.find(
                        (l) => l.value === item.codigoCategoria
                      ) ?? null
                    );
                    setPuntajeEdit(item.puntaje);
                    setPuntajeFormativoEdit(item.puntajeFormativo);
                    setSwDefectEdit(item.swDefecto);
                    SwDefectoValida(
                      item.codigoYear,
                      item.codigoCategoria,
                      item.codigoLocal,
                      2
                    );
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

                      setNuevaCategoria(null);
                      setPuntj("");
                      setPuntjFormativo("");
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
        totalRegistros={listaPuntXMerito.length}
        onPageChange={setPagina}
        extraRow={
          <>
            <td className="px-4 py-2">
              <DropdownSearch
                options={listaCategoria}
                value={nuevaCategoria}
                onChange={(val) => setNuevaCategoria(val ?? null)}
                isClearable={false}
                isSearchable={false}
                placeholder="Seleccione"
                className="w-full"
                disabled={modoEdicion != null || disablePermiso}
                includeSelectOption={true}
              />
            </td>
            {Number(localSeleccion?.value ?? -1) === 0 && (
              <td className="px-4 py-2 text-center">-</td>
            )}
            <td className="px-4 py-2">
              <TextInput
                value={puntj}
                onChange={setPuntj}
                className="w-full text-center"
                disabled={modoEdicion != null || disablePermiso}
                allowedChars="0-9"
                type="number"
                min={0}
                max={1000}
              />
            </td>
            <td className="px-4 py-2 text-center">
              <div
                onClick={() => {
                  if (
                    (disableSwDefectNuevo || disablePermiso) &&
                    Number(localSeleccion?.value ?? 0) > 0 &&
                    Number(nuevaCategoria?.value ?? 0) > 0
                  ) {
                    setErrorMessage(
                      "Ya se encuentra un puntaje por defecto registrado."
                    );
                    setErrorType("warning");
                    setModalOpen(true);
                  }
                }}
                className={`${
                  modoEdicion != null || disableSwDefectNuevo || disablePermiso
                    ? "cursor-pointer select-none"
                    : ""
                }`}
              >
                <div
                  className={`${
                    modoEdicion != null ||
                    disableSwDefectNuevo ||
                    disablePermiso
                      ? "pointer-events-none"
                      : ""
                  }`}
                >
                  <CheckboxInput
                    checked={swDefectNuevo}
                    onChange={setSwDefectNuevo}
                    disabled={
                      modoEdicion != null ||
                      disableSwDefectNuevo ||
                      disablePermiso
                    }
                  />
                </div>
              </div>
            </td>
            <td className="px-4 py-2">
              <TextInput
                value={puntjFormativo}
                onChange={setPuntjFormativo}
                className="w-full text-center"
                disabled={modoEdicion != null || disablePF || disablePermiso}
                allowedChars="0-9"
                type="number"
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
        onClick={() =>
          generarPDFPuntajeXMerito(
            listaPuntXMerito,
            logo,
            user?.nombreUsuario ?? "Usuario"
          )
        }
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

export default ListarPuntajeXMerito;
