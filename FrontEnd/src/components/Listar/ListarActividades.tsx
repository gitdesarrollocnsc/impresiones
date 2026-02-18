import { Fragment, useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import TextInput from "../../libreria/componentes/TextInput";
import Table from "../../libreria/componentes/Table";
import CustomButton from "../../libreria/componentes/CustomButton";
import EdicionActividad from "../Modal/Edicion/EdicionActividad";
import {
  deleteEliminarActividad,
  getListarActividades,
  putSwActividades,
} from "../../services/ActividadService";
import { Info, Pencil, Plus, Power, Printer, Trash2 } from "lucide-react";
import type { GetListaActividadesResponse } from "../../models/Actividades";
import { generarPDFActividades } from "../../utils/generarPDF";
import logo from "../../assets/img/logo-carmelitas.jpg";
import { getValidaPermiso } from "../../services/PermisosService";
import { COD_PAGINAS } from "../../config/codigoPagina";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";

const ListarActividades = () => {
  const { user } = useAuth();
  const registrosPorPagina = 10;

  const [paginaT, setPaginaT] = useState(1);
  const [text, setText] = useState("");
  const [isCrearOpen, setIsCrearOpen] = useState(false);
  const [actividades, setActividades] = useState<GetListaActividadesResponse[]>(
    []
  );
  const [actividadesBase, setActividadesBase] = useState<
    GetListaActividadesResponse[]
  >([]);

  const [loading, setLoading] = useState(false);

  const [disablePermiso, setDisablePermiso] = useState(false);

  const [accionModal, setAccionModal] = useState(0);
  const [actividad, setActividad] =
    useState<GetListaActividadesResponse | null>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [messageC, setMessageC] = useState("");
  const [modalOpenC, setModalOpenC] = useState(false);

  useEffect(() => {
    ValidaPermisos();
    ListaDatos();
  }, [user]);

  useEffect(() => {
    setPaginaT(1);
    if (text.trim() === "") {
      setActividades(actividadesBase);
    } else {
      setActividades(
        actividadesBase.filter((e) =>
          e.nombreActividad.toLowerCase().includes(text.toLowerCase())
        )
      );
    }
  }, [text, actividadesBase]);

  async function ValidaPermisos() {
    try {
      const dataP = await getValidaPermiso(
        user?.codigoCentroCosto,
        COD_PAGINAS.ACTIVIDAD,
        Number(user?.codigoGrupo ?? 0)
      );

      if ((dataP.data?.length ?? 0) <= 0) {
        setDisablePermiso(true);
        setModalOpen(true);
        setErrorType("warning");
        setErrorMessage("No posee permisos para editar");
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
    }
  }

  async function ListaDatos() {
    const nombreActividad = text;
    try {
      setPaginaT(1);
      setActividades([]);
      const data = await getListarActividades(nombreActividad);

      console.log("Pruebdadata", data);

      if (data.data) {
        setActividades(data.data);
        setActividadesBase(data.data);
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
    }
  }

  function EdicionRegistro(data: GetListaActividadesResponse) {
    setActividad(data);
    setAccionModal(2);
    setIsCrearOpen(true);
  }

  async function putSwActividad(codigo: number) {
    const codigoActividad = codigo ?? 0;

    try {
      setLoading(true);

      const dataAgregadaResult = await putSwActividades(codigoActividad);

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
        "Error al actualizar actividad. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  async function EliminarRegistro(dataEdit: GetListaActividadesResponse) {
    const codigoActividad = dataEdit.codigoActividad;

    setLoading(true);

    try {
      const dataAgregadaResult = await deleteEliminarActividad({
        codigoActividad: codigoActividad,
      });

      if (dataAgregadaResult?.data?.rpta == 1) {
        setErrorMessage(dataAgregadaResult.data?.mensaje);
        setErrorType("aprobado");
        setModalOpen(true);
        setText("");
        ListaDatos();
      } else {
        setErrorMessage(dataAgregadaResult.message ?? "");
        setErrorType("error");
        setModalOpen(true);
      }
    } catch (error) {
      setErrorMessage("Error al eliminar actividad. Comunicarse con sistemas.");
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Mantenimiento de Actividades
      </h2>

      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        <CustomButton
          icon={
            <Plus className="w-4 h-auto fill-white font-bold" strokeWidth={6} />
          }
          color="green"
          className="w-auto font-bold"
          onClick={() => {
            setIsCrearOpen(true);
            setAccionModal(1);
          }}
          disabled={disablePermiso}
        >
          Crear
        </CustomButton>
        <span>
          Mostrando {(paginaT - 1) * registrosPorPagina + 1}–
          {Math.min(paginaT * registrosPorPagina, actividades?.length ?? 0)} de{" "}
          {actividades?.length ?? 0} actividades
        </span>
      </div>

      <div className="mb-4 mt-2">
        <div className="flex flex-col gap-1 w-full">
          <label className="whitespace-nowrap font-medium text-gray-700">
            Buscar Actividades:
          </label>
          <TextInput
            value={text}
            onChange={setText}
            placeholder="Buscar Actividad"
            className="w-full flex-1"
          />
        </div>
      </div>

      {/* Tabla */}
      <Table
        thead={
          <>
            <tr>
              <th className="px-4 py-2 text-center font-extrabold">Nro</th>
              <th className="px-4 py-2 text-center font-extrabold">
                Categoría
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                Actividad
              </th>
              <th className="px-4 py-2 text-center font-extrabold">
                Motivo Puntaje
              </th>
              <th className="px-4 py-2 text-center font-extrabold">Estado</th>
              <th className="px-4 py-2 text-center font-extrabold">Acción</th>
            </tr>
          </>
        }
        data={actividades}
        renderRow={(item, index) => (
          <tr>
            {/*
              <td className="px-4 py-2 text-center">{item.codigoActividad}</td>
            */}
            <td className="px-4 py-2 text-center">
              {(paginaT - 1) * registrosPorPagina + index + 1}
            </td>
            <td className="px-4 py-2 text-center">{item.nombreCategoria}</td>
            <td className="px-4 py-2">{item.nombreActividad}</td>
            <td className="px-4 py-2">{item.nombreMotivoPuntaje}</td>
            <td className="px-4 py-2 text-center">
              <button
                onClick={() => putSwActividad(item.codigoActividad)}
                aria-label="Actualizar estado"
                disabled={disablePermiso}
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
                      setMessageC("¿Seguro que deseas eliminar la actividad?");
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
        totalRegistros={actividades.length}
        onPageChange={setPaginaT}
        extraRow={<></>}
      />

      <button
        className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 p-4 rounded-full shadow-lg flex items-center justify-center transition-all hover:cursor-pointer"
        title="Imprimir"
        aria-label="Imprimir"
        onClick={() =>
          generarPDFActividades(
            actividades,
            logo,
            user?.nombreUsuario ?? "Usuario"
          )
        }
      >
        <Printer className="w-6 h-6 text-white" />
      </button>

      {isCrearOpen && (
        <EdicionActividad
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
          codigoAccion={accionModal}
          actividad={actividad}
          disablePermiso={disablePermiso}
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

export default ListarActividades;
