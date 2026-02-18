import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import CustomButton from "../../libreria/componentes/CustomButton";
import DropdownSearch, {
  type OptionType,
} from "../../libreria/componentes/DropdownSearch";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import type {
  ListaPermisoVista,
  PostRegistroConfigPermisos,
} from "../../models/Permisos";
import Table from "../../libreria/componentes/Table";
import {
  getListarLocal,
  getListarPagina,
  getListarPerfil,
  getListarYear,
} from "../../services/GeneralService";
import type {
  GetListaLocalResponse,
  GetListaPaginaResponse,
  GetListaPerfilResponse,
  GetListaYearResponse,
} from "../../models/General";
import DatePickerSelect from "../../libreria/componentes/DatePickerSelect";
import {
  ClipboardList,
  Pencil,
  Save,
  SaveAll,
  Trash,
  Trash2,
  X,
} from "lucide-react";
import {
  getListarConfiguracionPermisos,
  postRegistrarConfiguracionPermisos,
} from "../../services/PermisosService";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";

const ListarConfigPermisos = () => {
  const { user } = useAuth();
  const registrosPorPagina = 10;

  const [paginaT, setPaginaT] = useState(1);
  const [loading, setLoading] = useState(false);

  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [yearSeleccion, setYearSeleccion] = useState<OptionType | null>(null);
  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [localSeleccion, setLocalSeleccion] = useState<OptionType | null>(null);
  const [listaPagina, setListaPagina] = useState<OptionType[]>([]);
  const [paginaSeleccion, setPaginaSeleccion] = useState<OptionType | null>(
    null
  );
  const [listaPerfil, setListaPerfil] = useState<OptionType[]>([]);
  const [perfilSeleccion, setPerfilSeleccion] = useState<OptionType | null>(
    null
  );

  const [fechaInicio, setFechaInicio] = useState<Date | null>(null);
  const [fechaFin, setFechaFin] = useState<Date | null>(null);

  const [fechaEditInicio, setFechaEditInicio] = useState<Date | null>(null);
  const [fechaEditFin, setFechaEditFin] = useState<Date | null>(null);

  const [errorMessage, setErrorMessage] = useState(""); // ← mensaje del error
  const [modalOpen, setModalOpen] = useState(false); // ← control del modal
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [permisosVista, setPermisosVista] = useState<ListaPermisoVista[]>([]);

  const [modoEdicion, setModoEdicion] = useState<string | null>(null);

  const [messageC, setMessageC] = useState("");
  const [modalOpenC, setModalOpenC] = useState(false);

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    ListaYear();
    ListaLocal();
    ListaPaginas();
  }, [user]);

  useEffect(() => {
    if (yearSeleccion && localSeleccion && paginaSeleccion) {
      ListaPerfil();
    }
  }, [yearSeleccion, localSeleccion, paginaSeleccion, fechaInicio, fechaFin]);

  useEffect(() => {
    if (listaPerfil.length > 0) {
      ConstruirPermisosVista();
    }
  }, [listaPerfil]);

  async function ListaDatos(dataPerfil: ListaPermisoVista[]) {
    const codigoYear = Number(yearSeleccion?.value ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoPaggina = Number(paginaSeleccion?.value ?? 0);
    const fechaIni = fechaInicio ?? new Date();
    const fechaF = fechaFin ?? new Date();

    try {
      const data = await getListarConfiguracionPermisos(
        codigoYear,
        codigoLocal,
        codigoPaggina,
        fechaIni,
        fechaF
      );

      const nuevaLista = dataPerfil.map((p) => {
        const coincide = data.data?.find(
          (d) =>
            d.codigoYear === p.codigoYear &&
            d.codigoLocal === p.codigoLocal &&
            d.codigoPagina === p.codigoPagina &&
            d.codigoPerfil === p.codigoPerfil
        );

        if (coincide) {
          return {
            ...p,
            idPermiso: coincide.idPermiso,
            fechaInicio: coincide.fechaInicio
              ? new Date(coincide.fechaInicio)
              : null,
            fechaFin: coincide.fechaFin ? new Date(coincide.fechaFin) : null,
          };
        }

        return {
          ...p,
          idPermiso: 0,
          fechaInicio: null,
          fechaFin: null,
        };
      });

      setPermisosVista(nuevaLista);
    } catch (error) {
      console.log("error", error);
      setPermisosVista([]);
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

  async function ListaPaginas() {
    try {
      const data = await getListarPagina();

      const paginaAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaPaginaResponse) => ({
          value: a.codigoPagina,
          label: a.nombrePagina,
        })
      );

      setListaPagina(paginaAdaptados);
    } catch (error) {
      console.error("Error al obtener lista local:", error);
      setListaPagina([]);
    }
  }

  async function ListaPerfil() {
    try {
      const data = await getListarPerfil();

      const paginaAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaPerfilResponse) => ({
          value: a.codigoPerfil,
          label: a.nombrePerfil,
        })
      );

      setListaPerfil(paginaAdaptados);
      setPerfilSeleccion(paginaAdaptados[0]);
    } catch (error) {
      console.error("Error al obtener lista local:", error);
      setListaPerfil([]);
    }
  }

  function ConstruirPermisosVista() {
    if (!listaPerfil || listaPerfil.length === 0) return;

    const registros: ListaPermisoVista[] = listaPerfil.map((p) => ({
      idPermiso: 0,
      codigoYear: Number(yearSeleccion?.value ?? 0),
      codigoLocal: localSeleccion?.value.toString() ?? "",
      nombreLocal: localSeleccion?.label ?? "",
      codigoPagina: Number(paginaSeleccion?.value ?? 0),
      codigoPerfil: Number(p.value),
      nombrePerfil: p.label,
      fechaInicio: null,
      fechaFin: null,
    }));

    setPermisosVista(registros);
    ListaDatos(registros);
  }

  async function RegistrarPermisos() {
    let dataEnvio: PostRegistroConfigPermisos[] = [];

    permisosVista.map((a) => {
      let fechaInicio = null;
      if (a.fechaInicio) {
        const fi = new Date(a.fechaInicio);
        fi.setHours(0, 0, 0, 0);
        fechaInicio = fi.toLocaleString("sv-SE").replace(" ", "T");
      }

      let fechaFin = null;
      if (a.fechaFin) {
        const ff = new Date(a.fechaFin);
        ff.setHours(23, 59, 59, 999);
        fechaFin = ff.toLocaleString("sv-SE").replace(" ", "T");
      }

      let dataI: PostRegistroConfigPermisos = {
        codigoLocal: localSeleccion?.value.toString() ?? "",
        codigoPagina: Number(paginaSeleccion?.value ?? 0),
        codigoPerfil: a.codigoPerfil,
        codigoYear: Number(yearSeleccion?.value ?? 0),
        fechaInicio: fechaInicio ?? null,
        fechaFin: fechaFin ?? null,
        idPermiso: a.idPermiso,
        codigoUsuario: user?.codigoUsuario ?? 0,
      };
      dataEnvio.push(dataI);
    });

    setLoading(true);

    try {
      const data = await postRegistrarConfiguracionPermisos(dataEnvio);

      console.log(data);

      if ((data.data?.rpta ?? 0) >= 1) {
        setModalOpen(true);
        setErrorType("aprobado");
        setErrorMessage("Se realizo el registro del permiso");
      }
    } catch (error: any) {
      setModalOpen(true);
      setErrorType("error");

      const mensaje =
        error?.response?.data?.message ||
        error?.message ||
        "Ocurrió un error inesperado";

      setErrorMessage(mensaje);
    } finally {
      setLoading(false);
    }
  }

  async function RegistrarPermisosUnidad(codigoPerfil: number) {
    let dataEnvio: PostRegistroConfigPermisos[] = [];

    permisosVista.map((a) => {
      let fechaInicio = null;
      if (fechaEditInicio) {
        const fi = new Date(fechaEditInicio);
        fi.setHours(0, 0, 0, 0);
        fechaInicio = fi.toLocaleString("sv-SE").replace(" ", "T");
      }

      let fechaFin = null;
      if (fechaEditFin) {
        const ff = new Date(fechaEditFin);
        ff.setHours(23, 59, 59, 999);
        fechaFin = ff.toLocaleString("sv-SE").replace(" ", "T");
      }

      let dataI: PostRegistroConfigPermisos = {
        codigoLocal: localSeleccion?.value.toString() ?? "",
        codigoPagina: Number(paginaSeleccion?.value ?? 0),
        codigoPerfil: a.codigoPerfil,
        codigoYear: Number(yearSeleccion?.value ?? 0),
        fechaInicio: fechaInicio ?? null,
        fechaFin: fechaFin ?? null,
        idPermiso: a.idPermiso,
        codigoUsuario: user?.codigoUsuario ?? 0,
      };

      if (codigoPerfil == a.codigoPerfil) {
        dataEnvio.push(dataI);
      }
    });

    setLoading(true);

    try {
      const data = await postRegistrarConfiguracionPermisos(dataEnvio);

      console.log(data);

      if ((data.data?.rpta ?? 0) >= 1) {
        setModalOpen(true);
        setErrorType("aprobado");
        setErrorMessage("Se realizo el registro del permiso");
      }
    } catch (error: any) {
      setModalOpen(true);
      setErrorType("error");

      const mensaje =
        error?.response?.data?.message ||
        error?.message ||
        "Ocurrió un error inesperado";

      setErrorMessage(mensaje);
    } finally {
      setLoading(false);
    }
  }

  const formatDate = (value: any) => {
    if (!value) return "";
    const date = new Date(value);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  async function RegistrarPermisosUnidadEliminar(codigoPerfil: number) {
    let dataEnvio: PostRegistroConfigPermisos[] = [];

    permisosVista.map((a) => {
      let dataI: PostRegistroConfigPermisos = {
        codigoLocal: localSeleccion?.value.toString() ?? "",
        codigoPagina: Number(paginaSeleccion?.value ?? 0),
        codigoPerfil: a.codigoPerfil,
        codigoYear: Number(yearSeleccion?.value ?? 0),
        fechaInicio: null,
        fechaFin: null,
        idPermiso: a.idPermiso,
        codigoUsuario: user?.codigoUsuario ?? 0,
      };

      if (codigoPerfil == a.codigoPerfil) {
        dataEnvio.push(dataI);
      }
    });

    setLoading(true);

    try {
      const data = await postRegistrarConfiguracionPermisos(dataEnvio);

      if ((data.data?.rpta ?? 0) >= 1) {
        setModalOpen(true);
        setErrorType("aprobado");
        setErrorMessage("Se actualizo el permiso");
      }
    } catch (error: any) {
      setModalOpen(true);
      setErrorType("error");

      const mensaje =
        error?.response?.data?.message ||
        error?.message ||
        "Ocurrió un error inesperado";

      setErrorMessage(mensaje);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Configuración de Permisos
      </h2>

      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        <CustomButton
          icon={<SaveAll className="w-4 h-auto " />}
          color="blue"
          className="w-auto font-bold"
          onClick={() => {
            RegistrarPermisos();
          }}
        >
          Guardar
        </CustomButton>
        <span></span>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-4 mt-2">
        <div className="flex flex-col gap-1 p-1 lg:p-2 w-full">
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

        <div className="flex flex-col gap-1 p-1 lg:p-2 w-full">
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

        <div className="flex flex-col gap-1 p-1 lg:p-2 w-full">
          <label className="text-sm font-medium text-slate-700">Página:</label>
          <DropdownSearch
            options={listaPagina}
            value={paginaSeleccion}
            onChange={setPaginaSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
            includeSelectOption={true}
          />
        </div>

        <div className="flex flex-col gap-1 p-1 lg:p-2 w-full">
          <label className="text-sm font-medium text-slate-700">Desde:</label>

          <div className="w-full">
            <DatePickerSelect
              value={fechaInicio}
              onChange={(data) => {
                setFechaInicio(data);
                setFechaFin(null);
              }}
              placeholder="Selecciona la fecha inicio"
              minDate={new Date()}
              maxDate={new Date(new Date().getFullYear(), 11, 31)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1 p-1 lg:p-2 w-full">
          <label className="text-sm font-medium text-slate-700">Hasta:</label>
          <DatePickerSelect
            value={fechaFin}
            onChange={setFechaFin}
            placeholder="Selecciona la fecha fin"
            minDate={fechaInicio ?? new Date()}
            maxDate={new Date(new Date().getFullYear(), 11, 31)}
          />
        </div>

        <div className="flex flex-col gap-1 p-1 lg:p-2 w-full">
          <label className="text-sm font-medium text-gray-50">.</label>
          <CustomButton
            icon={<ClipboardList className="w-4 h-auto " />}
            color="blue"
            className="w-auto font-bold"
            onClick={() => {
              setModoEdicion(null);

              const registros: ListaPermisoVista[] = permisosVista.map((p) => ({
                idPermiso: p.idPermiso,
                codigoYear: p.codigoYear,
                codigoLocal: p.codigoLocal,
                nombreLocal: p.nombreLocal,
                codigoPagina: p.codigoPagina,
                codigoPerfil: p.codigoPerfil,
                nombrePerfil: p.nombrePerfil,
                fechaInicio: fechaInicio,
                fechaFin: fechaFin,
              }));

              setPermisosVista(registros);
            }}
          >
            Replica
          </CustomButton>
        </div>
      </div>

      <Table
        thead={
          <thead>
            <tr>
              <th className="px-4 py-2 text-center font-extrabold">Nro</th>
              <th className="px-4 py-2 text-center font-extrabold">Perfil</th>
              <th className="px-4 py-2 text-center font-extrabold">Desde</th>
              <th className="px-4 py-2 text-center font-extrabold">Hasta</th>
              <th className="px-4 py-2 text-center font-extrabold">Acción</th>
            </tr>
          </thead>
        }
        data={permisosVista}
        renderRow={(item, index) =>
          modoEdicion === (index + 1).toString() ? (
            <>
              <td className="px-4 text-center py-2">
                {(paginaT - 1) * registrosPorPagina + index + 1}
              </td>

              <td className="px-4 py-2">{item.nombrePerfil}</td>
              <td className="px-4 py-2 text-center">
                <DatePickerSelect
                  value={fechaEditInicio}
                  onChange={(data) => {
                    setFechaEditInicio(data);
                    setFechaEditFin(null);
                  }}
                  placeholder="Selecciona la fecha fin"
                  minDate={new Date()}
                  maxDate={new Date(new Date().getFullYear(), 11, 31)}
                  className="w-full text-center"
                />
              </td>
              <td className="px-4 py-2 text-center">
                <DatePickerSelect
                  value={fechaEditFin}
                  onChange={setFechaEditFin}
                  placeholder="Selecciona la fecha fin"
                  minDate={fechaEditInicio ?? new Date()}
                  maxDate={new Date(new Date().getFullYear(), 11, 31)}
                  className="w-full text-center"
                />
              </td>

              <td className="text-center px-4 py-2">
                <button
                  title="save"
                  className="cursor-pointer"
                  onClick={() => {
                    setPermisosVista((prev) =>
                      prev.map((p, i) =>
                        i === index
                          ? {
                              ...p,
                              fechaInicio: fechaEditInicio,
                              fechaFin: fechaEditFin,
                            }
                          : p
                      )
                    );
                    RegistrarPermisosUnidad(item.codigoPerfil);
                    setModoEdicion(null);
                  }}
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
              <td className="px-4 text-center py-2">
                {(paginaT - 1) * registrosPorPagina + index + 1}
              </td>

              <td className="px-4 py-2">{item.nombrePerfil}</td>
              <td className="px-4 py-2 text-center">
                {formatDate(item.fechaInicio)}
              </td>
              <td className="px-4 py-2 text-center">
                {formatDate(item.fechaFin)}
              </td>
              <td className="text-center px-4 py-2">
                <button
                  title={"Editar" + item.idPermiso}
                  onClick={() => {
                    setModoEdicion((index + 1).toString());

                    setFechaEditInicio(
                      item.fechaInicio == null ? null : item.fechaInicio
                    );
                    setFechaEditFin(
                      item.fechaFin == null ? null : item.fechaFin
                    );
                  }}
                >
                  <TooltipIcon
                    icon={
                      <Pencil className="w-5 h-5 text-blue-500 cursor-pointer hover:scale-110 transition-transform" />
                    }
                    text={"Editar"}
                  />
                </button>
                <button
                  title="cancel"
                  className="cursor-pointer"
                  onClick={() => {
                    setPendingAction(() => () => {
                      setModoEdicion(null);
                      setPermisosVista((prev) =>
                        prev.map((p, i) =>
                          i === index
                            ? { ...p, fechaInicio: null, fechaFin: null }
                            : p
                        )
                      );
                      RegistrarPermisosUnidadEliminar(item.codigoPerfil);
                    });
                    setMessageC("¿Seguro que deseas eliminar este permiso?");
                    setModalOpenC(true);
                  }}
                >
                  <TooltipIcon
                    icon={
                      <Trash2
                        className={`w-5 h-5 mx-2 text-red-600 hover:scale-110 transition-transform`}
                      />
                    }
                    text={"Eliminar"}
                  />
                </button>
              </td>
            </>
          )
        }
        pagina={paginaT}
        pageSize={registrosPorPagina}
        totalRegistros={permisosVista?.length}
        onPageChange={setPaginaT}
      />

      <ErrorModal
        message={errorMessage}
        isOpen={modalOpen}
        type={errorType}
        onClose={() => {
          ListaDatos(permisosVista);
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

export default ListarConfigPermisos;
