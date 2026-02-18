import {
  Check,
  Info,
  Pencil,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from "lucide-react";
import CustomButton from "../../libreria/componentes/CustomButton";
import Table from "../../libreria/componentes/Table";
import ErrorModal from "../Modal/Mensaje/ErrorModal";
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { OptionType } from "../../libreria/componentes/DropdownSearch";
import {
  getListarAlumnoXGradoXSeccion,
  getListarAlumnoXLocal,
  getListarAulas,
  getListarCategorias,
  getListarGradoRegPunt,
  getListarLocal,
  getListarSeccion,
  getListarYear,
} from "../../services/GeneralService";
import type {
  GetListaAlumnosXLocalResponse,
  GetListaAulasResponse,
  GetListaCategoriasResponse,
  GetListaGradoRegPuntResponse,
  GetListaLocalResponse,
  GetListaSeccionResponse,
  GetListaYearResponse,
} from "../../models/General";
import DropdownSearch from "../../libreria/componentes/DropdownSearch";
import CheckboxInput from "../../libreria/componentes/CheckboxInput";
import TooltipIcon from "../../libreria/componentes/TooltipIcon";
import {
  getListarConfigActividadesXCategoria,
  getListarConfigActividadesXCategoriaXLocal,
} from "../../services/ActividadService";
import type { GetListarActividadesXCategoriaResponse } from "../../models/Actividades";
import type {
  GetListarRegistrarPuntaje,
  GetListarRegistrarPuntajeTabla1Response,
  GetListarRegistrarPuntajeTabla5Response,
  PostRegistrarRegistroPuntaje,
  PutActualizarRegistroPuntaje,
} from "../../models/RegistroPuntaje";
import {
  deleteBorrarRegistroPuntaje,
  getListarRegistroPuntajeTabla1,
  getListarRegistroPuntajeTabla2,
  getListarRegistroPuntajeTabla3,
  getListarRegistroPuntajeTabla4,
  getListarRegistroPuntajeTabla5,
  postRegistrarRegistroPuntaje,
  putActualizarRegistroPuntaje,
} from "../../services/RegistroPuntajeService";
import {
  getListarPuntajeXMer,
  getListarPuntajeXPos,
} from "../../services/PuntajeService";
import type { GetListarPuntajeXPosicionesResponse } from "../../models/PuntajeXPosicion";
import EdicionRegPuntTip5 from "../Modal/Edicion/EdicionRegPuntTip5";
import { getValidaPermiso } from "../../services/PermisosService";
import { COD_PAGINAS } from "../../config/codigoPagina";
import ConfirmacionModal from "../Modal/Mensaje/ConfirmacionModal";
import { COD_GRUPO } from "../../utils/CodigoGrupo";

const ListarRegistroPuntaje = () => {
  const { user } = useAuth();

  //Total de paginas (paginator)
  const [paginaT, setPaginaT] = useState(1);
  const registrosPorPagina = 10;

  const [isCrearOpen, setIsCrearOpen] = useState(false);
  const [accionModal, setAccionModal] = useState(0);

  //Year
  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [yearSeleccion, setYearSeleccion] = useState<OptionType | null>(null);

  //Local
  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [localSeleccion, setLocalSeleccion] = useState<OptionType | null>(null);

  //Grado
  const [listaGrado, setListaGrado] = useState<OptionType[]>([]);
  const [gradoSeleccion, setGradoSeleccion] = useState<OptionType | null>(null);

  //Seccion
  const [listaSeccion, setListaSeccion] = useState<OptionType[]>([]);
  const [seccionSeleccion, setSeccionSeleccion] = useState<OptionType | null>(
    null
  );

  //Categoria
  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [categoriaSeleccion, setCategoriaSeleccion] =
    useState<OptionType | null>(null);

  //Actividad
  const [listaActividad, setListaActividad] = useState<OptionType[]>([]);
  const [actividadSeleccion, setActividadSeleccion] =
    useState<OptionType | null>(null);

  //Loading
  const [loading, setLoading] = useState(false);

  //Error Modal
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  const [disablePermiso, setDisablePermiso] = useState(false);

  //Vista Lista 1
  const [swPuntajeFomr1, setSwPuntajeFomr1] = useState<boolean>(false);

  const [listaAlumnosTipo1, setListaAlumnosTipo1] = useState<OptionType[]>([]);
  const [alumnosTipo1, setAlumnosTipo1] = useState<OptionType | null>(null);
  const [aulaEditaNombre, setAulaEditaNombre] = useState("");
  const [familiaEditaNombre, setFamiliaEditaNombre] = useState("");
  const [gradoEdita, setGradoEdita] = useState(0);
  const [seccionEdita, setSeccionEdita] = useState(0);
  const [sumTotalEdita, setSumTotalEdita] = useState(0);

  const [sumTotalGuar, setSumTotalGuar] = useState(0);

  const [listaPuntajeTabla1, setListaPuntajeTabla1] = useState<any[]>([]);

  const [listaPuntXPos, setListaPuntXPos] = useState<
    GetListarPuntajeXPosicionesResponse[]
  >([]);
  //

  //Vista Lista 3
  //Aula
  const [listaAulaEdit, setListaAulaEdit] = useState<OptionType[]>([]);
  const [aulaEditSeleccion, setAulaEditSeleccion] = useState<OptionType | null>(
    null
  );
  //

  //Vista Lista 4 y 5
  const [listaPuntXMer, setListaPuntXMer] = useState<
    GetListarPuntajeXPosicionesResponse[]
  >([]);
  const [puntXMerSeleccion, setPuntXMerSeleccion] =
    useState<GetListarPuntajeXPosicionesResponse | null>(null);

  const [listaAlumnosTipo1Guar, setListaAlumnosTipo1Guar] = useState<
    OptionType[]
  >([]);
  const [alumnosTipo1Guar, setAlumnosTipo1Guar] = useState<OptionType | null>(
    null
  );

  const [puntajeTipo5, setPuntajeTipo5] =
    useState<GetListarRegistrarPuntajeTabla5Response | null>(null);

  const [aulaGuardarNombre, setAulaGuardarNombre] = useState("");
  const [familiaGuardarNombre, setFamiliaGuardarNombre] = useState("");
  const [gradoGuardar, setGradoGuardar] = useState(0);
  const [seccionGuardar, setSeccionGuardar] = useState(0);

  const [swPuntajeFomr1Edit, setSwPuntajeFomr1Edit] = useState<boolean>(false);
  //

  const [modoEdicion, setModoEdicion] = useState<string | null>(null);

  const [tipoVista, setTipoVista] = useState(0);

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [messageC, setMessageC] = useState("");
  const [modalOpenC, setModalOpenC] = useState(false);

  useEffect(() => {
    ValidaPermisos();
    ListaYear();
    ListaLocal();
    ListaCategoria();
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
    if (localSeleccion && Number(actividadSeleccion?.value ?? 0) > 0) {
      ListarGrado(localSeleccion.value.toString() ?? "");
      ListaSeccion(localSeleccion.value.toString() ?? "");
    }
  }, [localSeleccion, actividadSeleccion]);

  useEffect(() => {
    if (categoriaSeleccion && localSeleccion) {
      ListaActividadesXCategoriaXLocal(
        localSeleccion.value.toString() ?? "",
        Number(categoriaSeleccion.value) ?? -1
      );
    }
  }, [categoriaSeleccion, localSeleccion]);

  useEffect(() => {
    const gradoOk = Number(gradoSeleccion?.value ?? -1) > -1;
    const seccionOk = Number(seccionSeleccion?.value ?? -1) > -1;
    const actividadOk = Number(actividadSeleccion?.value ?? -1) > -1;

    let nuevoTipo = 0;

    if (actividadSeleccion && gradoOk && seccionOk && actividadOk) {
      if (actividadSeleccion.valorextra5 === "1") {
        if (actividadSeleccion.valorextra1 === "1") {
          if (actividadSeleccion.valorextra2 === "1") {
          } else if (actividadSeleccion.valorextra2 === "0") {
            if (actividadSeleccion.valorextra3 === "1") {
            } else if (actividadSeleccion.valorextra3 === "0") {
              if (actividadSeleccion.valorextra4 === "1") {
                nuevoTipo = 1;
              } else if (actividadSeleccion.valorextra4 === "2") {
                nuevoTipo = 2;
              } else if (actividadSeleccion.valorextra4 === "3") {
              }
            }
          }
        } else if (actividadSeleccion.valorextra1 === "0") {
          if (actividadSeleccion.valorextra2 === "1") {
            if (actividadSeleccion.valorextra3 === "1") {
            } else if (actividadSeleccion.valorextra3 === "0") {
              if (actividadSeleccion.valorextra4 === "1") {
              } else if (actividadSeleccion.valorextra4 === "2") {
                nuevoTipo = 5;
              }
            }
          } else if (actividadSeleccion.valorextra2 === "0") {
            if (actividadSeleccion.valorextra3 === "1") {
            } else if (actividadSeleccion.valorextra3 === "0") {
              if (actividadSeleccion.valorextra4 === "1") {
              } else if (actividadSeleccion.valorextra4 === "2") {
                nuevoTipo = 4;
              }
            }
          }
        }
      } else if (actividadSeleccion.valorextra5 === "2") {
        if (actividadSeleccion.valorextra1 === "1") {
          if (actividadSeleccion.valorextra2 === "1") {
          } else if (actividadSeleccion.valorextra2 === "0") {
            if (actividadSeleccion.valorextra3 === "1") {
            } else if (actividadSeleccion.valorextra3 === "0") {
              if (actividadSeleccion.valorextra4 === "1") {
                nuevoTipo = 3;
              } else if (actividadSeleccion.valorextra4 === "0") {
              }
            }
          }
        } else if (actividadSeleccion.valorextra1 === "0") {
          if (actividadSeleccion.valorextra2 === "1") {
          } else if (actividadSeleccion.valorextra2 === "0") {
            if (actividadSeleccion.valorextra3 === "1") {
            } else if (actividadSeleccion.valorextra3 === "0") {
              if (actividadSeleccion.valorextra4 === "1") {
                nuevoTipo = 3;
              } else if (actividadSeleccion.valorextra4 === "0") {
              }
            }
          }
        }
      }
    }

    setTipoVista(nuevoTipo);
  }, [actividadSeleccion, gradoSeleccion, seccionSeleccion]);

  useEffect(() => {
    const ready =
      yearSeleccion &&
      localSeleccion &&
      gradoSeleccion &&
      seccionSeleccion &&
      categoriaSeleccion &&
      actividadSeleccion;

    if (!ready) return;

    setAulaEditaNombre("");
    setFamiliaEditaNombre("");

    ListaDatos();
    setModoEdicion("");
  }, [
    tipoVista,
    yearSeleccion,
    localSeleccion,
    gradoSeleccion,
    seccionSeleccion,
    categoriaSeleccion,
    actividadSeleccion,
  ]);

  useEffect(() => {
    if (gradoSeleccion && seccionSeleccion) {
      if (tipoVista == 2) {
        const local = localSeleccion?.value.toString() ?? "";
        const year = Number(yearSeleccion?.value ?? 0);
        const grado = Number(gradoSeleccion?.value ?? 0);
        const seccion = Number(seccionSeleccion?.value ?? 0);

        ListaAlumnoXGradoXSeccion(local, year, grado, seccion);
      }
    }
  }, [gradoSeleccion, seccionSeleccion]);

  useEffect(() => {
    if (actividadSeleccion) {
      setListaAlumnosTipo1([]);
      setGradoSeleccion(null);
      setSeccionSeleccion(null);
      if (Number(actividadSeleccion.value ?? -1) == -1) {
        setListaGrado([]);
        setListaSeccion([]);
      }
    }
  }, [actividadSeleccion]);

  async function ValidaPermisos() {
    try {
      const dataP = await getValidaPermiso(
        user?.codigoCentroCosto,
        COD_PAGINAS.REGPUNTAJE,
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

      const localAdaptados: OptionType[] = (data.data ?? [])
        .filter((a: GetListaLocalResponse) => Number(a.codigoLocal ?? 0) > 0)
        .map((a: GetListaLocalResponse) => ({
          value: a.codigoLocal,
          label: a.descripcion,
        }));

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

  async function ListaActividadesXCategoriaXLocal(
    codigoLocal: string,
    codigoCategoria: number
  ) {
    try {
      const data = await getListarConfigActividadesXCategoriaXLocal(
        codigoLocal,
        codigoCategoria
      );

      const categoriasAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListarActividadesXCategoriaResponse) => ({
          value: a.codigoActividad,
          label: a.nombreActividad,
          valorextra1: a.swCompetencia ? "1" : "0",
          valorextra2: a.swMultiPunto ? "1" : "0",
          valorextra3: a.swPuntajeSelectivo ? "1" : "0",
          valorextra4: a.codigoAmbito.toString(),
          valorextra5: a.codigoTipoActividad.toString(),
        })
      );

      setListaActividad(categoriasAdaptados);
      setActividadSeleccion(null);
    } catch (error) {
      console.error("Error al obtener lista de actividade:", error);
      setListaActividad([]);
      setActividadSeleccion(null);
    }
  }

  async function ListarGrado(codLocal: string) {
    try {
      const data = await getListarGradoRegPunt(codLocal);

      let gradoAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaGradoRegPuntResponse) => ({
          value: a.codigoGrado,
          label: a.descripcionGrado,
          valorextra1: a.nombreGrado,
        })
      );

      if (actividadSeleccion?.valorextra4 == "1") {
        gradoAdaptados = gradoAdaptados.filter(
          (a) => Number(a.value ?? -1) == 0
        );
      } else if (
        actividadSeleccion?.valorextra4 == "2" ||
        actividadSeleccion?.valorextra4 == "3"
      ) {
        gradoAdaptados = gradoAdaptados.filter(
          (a) => Number(a.value ?? -1) > 0
        );
      }

      setListaGrado(gradoAdaptados);
    } catch (error) {
      console.error("Error al obtener lista categorias:", error);
      setListaGrado([]);
    }
  }

  async function ListaSeccion(codigoLocal: string) {
    try {
      const data = await getListarSeccion(codigoLocal);

      let categoriasAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaSeccionResponse) => ({
          value: a.codigoSeccion,
          label: a.nombreSeccion,
        })
      );

      if (actividadSeleccion?.valorextra4 == "1") {
        categoriasAdaptados = categoriasAdaptados.filter(
          (a) => Number(a.value ?? -1) == 0
        );
      } else if (actividadSeleccion?.valorextra4 == "2") {
        categoriasAdaptados = categoriasAdaptados.filter(
          (a) => Number(a.value ?? -1) > 0
        );
      }

      setListaSeccion(categoriasAdaptados);
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
      setListaCategoria([]);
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
          valorextra1: a.swDefecto ? "1" : "0",
        }));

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

  async function ListaIntegrantesXLocal(
    codigoLocal: string,
    codigoYear: number,
    codigoIntegrante: string = ""
  ) {
    try {
      const data = await getListarAlumnoXLocal(
        codigoLocal,
        codigoYear,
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

      setListaAlumnosTipo1(categoriasAdaptados);

      if (codigoIntegrante != "") {
        const result =
          categoriasAdaptados.find(
            (e) => (e.value.toString() ?? "") == codigoIntegrante
          ) ?? null;
        setAlumnosTipo1(result);
      } else {
        setAlumnosTipo1(null);
      }
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
      setListaAlumnosTipo1([]);
      setAlumnosTipo1(null);
    }
  }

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

      setListaAlumnosTipo1(categoriasAdaptados);

      if (codigoIntegrante != "") {
        const result =
          categoriasAdaptados.find(
            (e) => (e.value.toString() ?? "") == codigoIntegrante
          ) ?? null;
        setAlumnosTipo1(result);
      } else {
        setAlumnosTipo1(null);
      }
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
      setListaAlumnosTipo1([]);
      setAlumnosTipo1(null);
    }
  }

  async function ListaAlumnoXGradoXSeccionGuardar(
    codigoLocal: string,
    codigoYear: number,
    codigoGrado: number,
    codigoSeccion: number
  ) {
    try {
      const data = await getListarAlumnoXGradoXSeccion(
        codigoLocal,
        codigoYear,
        codigoGrado,
        codigoSeccion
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

      setListaAlumnosTipo1Guar(categoriasAdaptados);
      setAlumnosTipo1Guar(null);
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
      setListaAlumnosTipo1Guar([]);
      setAlumnosTipo1Guar(null);
    }
  }

  async function ListaAulas(
    codigoLocal: string,
    codigoYear: number,
    codigoGrado: number,
    codigoSeccion: number,
    gradoSel: number = 0,
    seccionSel: number = 0
  ) {
    try {
      const data = await getListarAulas(
        codigoLocal,
        codigoYear,
        codigoGrado,
        codigoSeccion
      );

      const aulasAdaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListaAulasResponse) => ({
          value: a.codigoOrden,
          label: a.nombreAula,
          valorextra1: a.codigoYear.toString(),
          valorextra2: a.codigoLocal,
          valorextra3: a.codigoGrado.toString(),
          valorextra4: a.codigoSeccion.toString(),
        })
      );

      setListaAulaEdit(aulasAdaptados);

      if (gradoSel != 0 && seccionSel != 0) {
        const result =
          aulasAdaptados.find(
            (e) =>
              Number(e.valorextra3 ?? 0) == gradoSel &&
              Number(e.valorextra4 ?? 0) == seccionSel
          ) ?? null;
        setAulaEditSeleccion(result);
      } else {
        setAulaEditSeleccion(null);
      }
    } catch (error) {
      console.error("Error al obtener lista seccion:", error);
      setListaAulaEdit([]);
      setAulaEditSeleccion(null);
    }
  }

  async function ListaDatos() {
    const codigoYear = Number(yearSeleccion?.value) ?? 0;
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoGrado = Number(gradoSeleccion?.value) ?? 0;
    const codigoSeccion = Number(seccionSeleccion?.value) ?? 0;
    const codigoCategoria = Number(categoriaSeleccion?.value) ?? 0;
    const codigoActividad = Number(actividadSeleccion?.value) ?? 0;

    if (Number(codigoLocal) <= 0) {
      setListaPuntajeTabla1([]);
      return;
    }

    if (Number(codigoActividad) < 0) {
      setListaPuntajeTabla1([]);
      return;
    }

    if (Number(codigoGrado) < 0) {
      setListaPuntajeTabla1([]);
      return;
    }

    if (Number(codigoSeccion) < 0) {
      setListaPuntajeTabla1([]);
      return;
    }

    const envio: GetListarRegistrarPuntaje = {
      codigoActividad: codigoActividad,
      codigoCategoria: codigoCategoria,
      codigoGrado: codigoGrado,
      codigoLocal: codigoLocal,
      codigoSeccion: codigoSeccion,
      codigoYear: codigoYear,
    };

    if (tipoVista == 1) {
      try {
        setPaginaT(1);
        setListaPuntajeTabla1([]);
        const data = await getListarRegistroPuntajeTabla1(envio);

        if (data.data) {
          ListaPuntajeXPosicion();
          setListaPuntajeTabla1(data.data);
        }
      } catch (error) {
        console.error("Error al obtener la lista:", error);
        setListaPuntajeTabla1([]);
      }
    } else if (tipoVista == 2) {
      try {
        setListaPuntajeTabla1([]);
        const data = await getListarRegistroPuntajeTabla2(envio);

        if (data.data) {
          ListaPuntajeXPosicion();
          setListaPuntajeTabla1(data.data);
        }
      } catch (error) {
        console.error("Error al obtener calendario:", error);
        setListaPuntajeTabla1([]);
      }
    } else if (tipoVista == 3) {
      try {
        setListaPuntajeTabla1([]);
        const data = await getListarRegistroPuntajeTabla3(envio);

        console.log("DataTabla3", data);

        if (data.data) {
          ListaPuntajeXPosicion();
          setListaPuntajeTabla1(data.data);
        }
      } catch (error) {
        console.error("Error al obtener calendario:", error);
        setListaPuntajeTabla1([]);
      }
    } else if (tipoVista == 4) {
      try {
        setListaPuntajeTabla1([]);
        const data = await getListarRegistroPuntajeTabla4(envio);

        console.log("DataTabla3", data);

        if (data.success) {
          ListaAlumnoXGradoXSeccionGuardar(
            codigoLocal,
            codigoYear,
            codigoGrado,
            codigoSeccion
          );
          ListaPuntajeXMerito();
          if (data.data) setListaPuntajeTabla1(data.data);
        }
      } catch (error) {
        console.error("Error al obtener calendario:", error);
        setListaPuntajeTabla1([]);
      }
    } else if (tipoVista == 5) {
      try {
        setListaPuntajeTabla1([]);
        const data = await getListarRegistroPuntajeTabla5(envio);

        if (data.data) {
          setListaPuntajeTabla1(data.data);
        }
      } catch (error) {
        console.error("Error al obtener la lista:", error);
        setListaPuntajeTabla1([]);
      }
    } else {
      setListaPuntajeTabla1([]);
    }
  }

  const renderThead = () => {
    if (tipoVista == 1) {
      return (
        <tr>
          <th className="px-4 py-2 text-center font-extrabold">Puesto</th>
          <th className="px-4 py-2 text-center font-extrabold">Alumno</th>
          <th className="px-4 py-2 text-center font-extrabold">Aula</th>
          <th className="px-4 py-2 text-center font-extrabold">Familia</th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje del Concurso
          </th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje Formativo
          </th>
          <th className="px-4 py-2 text-center font-extrabold">Total</th>
          <th className="px-4 py-2 text-center font-extrabold">Acción</th>
        </tr>
      );
    } else if (tipoVista == 2) {
      return (
        <tr>
          <th className="px-4 py-2 text-center font-extrabold">Puesto</th>
          <th className="px-4 py-2 text-center font-extrabold">Alumno</th>
          <th className="px-4 py-2 text-center font-extrabold">Familia</th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje del Concurso
          </th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje Formativo
          </th>
          <th className="px-4 py-2 text-center font-extrabold">Total</th>
          <th className="px-4 py-2 text-center font-extrabold">Acción</th>
        </tr>
      );
    } else if (tipoVista == 3) {
      return (
        <tr>
          <th className="px-4 py-2 text-center font-extrabold">Puesto</th>
          <th className="px-4 py-2 text-center font-extrabold">Aula</th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje del Concurso
          </th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje Formativo
          </th>
          <th className="px-4 py-2 text-center font-extrabold">Total</th>
          <th className="px-4 py-2 text-center font-extrabold">Acción</th>
        </tr>
      );
    } else if (tipoVista == 4) {
      return (
        <tr>
          <th className="px-4 py-2 text-center font-extrabold">N°</th>
          <th className="px-4 py-2 text-center font-extrabold">Alumno</th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje del Concurso
          </th>
          <th className="px-4 py-2 text-center font-extrabold">
            Puntaje Formativo
          </th>
          <th className="px-4 py-2 text-center font-extrabold">Total</th>
          <th className="px-4 py-2 text-center font-extrabold">Acción</th>
        </tr>
      );
    } else if (tipoVista == 5) {
      return (
        <tr>
          <th className="px-4 py-2 text-center font-extrabold">N°</th>
          <th className="px-4 py-2 text-center font-extrabold">Alumno</th>
          <th className="px-4 py-2 text-center font-extrabold">
            Mótivo del Mérito
          </th>
          <th className="px-4 py-2 text-center font-extrabold">Fecha</th>
          <th className="px-4 py-2 text-center font-extrabold">Acción</th>
        </tr>
      );
    }

    return (
      <tr>
        <th className="px-4 py-2 text-center font-extrabold">
          Seleccionar todos los campos porfavor
        </th>
      </tr>
    );
  };

  const renderExtraRow = () => {
    if (tipoVista == 1) {
      return <></>;
    } else if (tipoVista == 2) {
      return <></>;
    } else if (tipoVista == 3) {
      return <></>;
    } else if (tipoVista == 4) {
      return (
        <>
          <td className="px-4 py-2 text-center">-</td>
          <td className="px-4 py-2 text-center">
            <DropdownSearch
              options={listaAlumnosTipo1Guar}
              value={alumnosTipo1Guar}
              onChange={(v) => {
                setAlumnosTipo1Guar(v ?? null);
                setAulaGuardarNombre(
                  (v?.valorextra1 ?? "") + " " + (v?.valorextra2 ?? "")
                );
                setFamiliaGuardarNombre(v?.valorextra3 ?? "");
                setGradoGuardar(Number(v?.valorextra4 ?? 0));
                setSeccionGuardar(Number(v?.valorextra5 ?? 0));
              }}
              isClearable={true}
              isSearchable={true}
              disabled={disablePermiso}
            />
          </td>
          <td className="px-4 py-2 text-center">
            {puntXMerSeleccion?.puntaje}
          </td>
          <td className="px-4 py-2 text-center">
            <CheckboxInput
              checked={swPuntajeFomr1}
              disabled={disablePermiso}
              onChange={(v) => {
                setSwPuntajeFomr1(v);

                if (v) {
                  setSumTotalGuar(
                    (puntXMerSeleccion?.puntaje ?? 0) +
                      (puntXMerSeleccion?.puntajeFormativo ?? 0)
                  );
                } else {
                  setSumTotalGuar(puntXMerSeleccion?.puntaje ?? 0);
                }
              }}
            />
          </td>
          <td className="px-4 py-2 text-center">{sumTotalGuar}</td>
          <td className="px-4 py-2 text-center">
            <button
              title="Editar"
              onClick={() => {
                GuardarEdicion(null);
              }}
              disabled={disablePermiso}
            >
              <TooltipIcon
                icon={
                  <Save
                    className={`${
                      disablePermiso
                        ? "text-gray-400"
                        : "text-black cursor-pointer hover:scale-110 transition-transform"
                    }`}
                  />
                }
                text={"Editar"}
              />
            </button>
          </td>
        </>
      );
    } else if (tipoVista == 5) {
      return <></>;
    }
    return <></>;
  };

  const formatFecha = (fecha: string) => {
    if (!fecha) return "";

    return new Date(fecha).toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  async function EliminarRegistro(dataEdit: number) {
    setLoading(true);

    try {
      const dataAgregadaResult = await deleteBorrarRegistroPuntaje({
        idRegistro: dataEdit,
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
        "Error al eliminar el puntaje. Comunicarse con sistemas."
      );
      setErrorType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  }

  const renderBody = (item: any, index: number) => {
    if (tipoVista == 1) {
      return modoEdicion === index.toString() ? (
        <>
          <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
          <td className="px-4 py-2 text-center">
            <DropdownSearch
              options={listaAlumnosTipo1}
              value={alumnosTipo1}
              onChange={(v) => {
                setAlumnosTipo1(v ?? null);
                setAulaEditaNombre(
                  (v?.valorextra1 ?? "") + " " + (v?.valorextra2 ?? "")
                );
                setFamiliaEditaNombre(v?.valorextra3 ?? "");
                setGradoEdita(Number(v?.valorextra4 ?? 0));
                setSeccionEdita(Number(v?.valorextra5 ?? 0));
              }}
              isClearable={true}
              isSearchable={true}
              disabled={disablePermiso}
            />
          </td>
          <td className="px-4 py-2 text-center">
            {item.idRegistro == 0 ? aulaEditaNombre : item.nombreAula}
          </td>
          <td className="px-4 py-2 text-center">
            {item.idRegistro == 0 ? familiaEditaNombre : item.nombreFamilia}
          </td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <CheckboxInput
              checked={swPuntajeFomr1}
              onChange={(v) => {
                setSwPuntajeFomr1(v);
                if (v) {
                  const ptjFormativo = listaPuntXPos.find(
                    (a) => a.orden == item.codigoOrden
                  );

                  setSumTotalEdita(
                    item.puntaje + ptjFormativo?.puntajeFormativo
                  );
                } else {
                  setSumTotalEdita(item.puntaje);
                }
              }}
            />
          </td>
          <td className="px-4 py-2 text-center">{sumTotalEdita}</td>
          <td className="text-center px-4 py-2">
            <button
              title="save"
              className="cursor-pointer"
              onClick={() => {
                if (item.idRegistro == 0) {
                  GuardarEdicion(item);
                } else {
                  ActualizarEdicion(item);
                }
              }}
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
                setAulaEditaNombre("");
                setFamiliaEditaNombre("");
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
          <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
          <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
          <td className="px-4 py-2 text-center">{item.nombreAula}</td>
          <td className="px-4 py-2 text-center">{item.nombreFamilia}</td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <button>
              {item.swPtjeFormativo ? (
                <Check className="text-green-500 w-6 h-6" />
              ) : (
                <X className="text-red-500 w-6 h-6" />
              )}
            </button>
          </td>
          <td className="px-4 py-2 text-center">{item.total}</td>
          <td className="px-4 py-2 text-center">
            <button
              title="Editar"
              onClick={() => {
                const local = localSeleccion?.value.toString() ?? "";
                const year = Number(yearSeleccion?.value ?? 0);
                let integrate = "";

                if (
                  item.codigoIntegrante == null ||
                  item.codigoIntegrante == ""
                ) {
                  integrate = "";
                  setSwPuntajeFomr1(false);
                } else {
                  integrate = item.codigoIntegrante;
                  setSwPuntajeFomr1(item.swPtjeFormativo);
                }

                if (item.swPtjeFormativo) {
                  setSumTotalEdita(item.puntaje + item.ptjeFormativo);
                } else {
                  setSumTotalEdita(item.puntaje);
                }

                setModoEdicion(index.toString());

                if (tipoVista == 1) {
                  ListaIntegrantesXLocal(local, year, integrate);
                }
              }}
              disabled={disablePermiso}
            >
              <TooltipIcon
                icon={
                  <Pencil
                    className={`${
                      disablePermiso
                        ? "text-gray-400"
                        : "text-blue-500 cursor-pointer hover:scale-110 transition-transform"
                    }`}
                  />
                }
                text={"Editar"}
              />
            </button>
          </td>
        </>
      );
    } else if (tipoVista == 2) {
      return modoEdicion === index.toString() ? (
        <>
          <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
          <td className="px-4 py-2 text-center">
            <DropdownSearch
              options={listaAlumnosTipo1}
              value={alumnosTipo1}
              onChange={(v) => {
                setAlumnosTipo1(v ?? null);
                setAulaEditaNombre(
                  (v?.valorextra1 ?? "") + " " + (v?.valorextra2 ?? "")
                );
                setFamiliaEditaNombre(v?.valorextra3 ?? "");
                setGradoEdita(Number(v?.valorextra4 ?? 0));
                setSeccionEdita(Number(v?.valorextra5 ?? 0));
              }}
              isClearable={true}
              isSearchable={true}
              disabled={disablePermiso}
            />
          </td>
          <td className="px-4 py-2 text-center">
            {item.idRegistro == 0 ? familiaEditaNombre : item.nombreFamilia}
          </td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <CheckboxInput
              checked={swPuntajeFomr1}
              onChange={(v) => {
                setSwPuntajeFomr1(v);
                if (v) {
                  const ptjFormativo = listaPuntXPos.find(
                    (a) => a.orden == item.codigoOrden
                  );

                  setSumTotalEdita(
                    item.puntaje + ptjFormativo?.puntajeFormativo
                  );
                } else {
                  setSumTotalEdita(item.puntaje);
                }
              }}
            />
          </td>
          <td className="px-4 py-2 text-center">{sumTotalEdita}</td>
          <td className="text-center px-4 py-2">
            <button
              title="save"
              className="cursor-pointer"
              onClick={() => {
                if (item.idRegistro == 0) {
                  GuardarEdicion(item);
                } else {
                  ActualizarEdicion(item);
                }
              }}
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
                setFamiliaEditaNombre("");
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
          <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
          <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
          <td className="px-4 py-2 text-center">{item.nombreFamilia}</td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <button>
              {item.swPtjeFormativo ? (
                <Check className="text-green-500 w-6 h-6" />
              ) : (
                <X className="text-red-500 w-6 h-6" />
              )}
            </button>
          </td>
          <td className="px-4 py-2 text-center">{item.total}</td>
          <td className="px-4 py-2 text-center">
            <button
              title="Editar"
              onClick={() => {
                const local = localSeleccion?.value.toString() ?? "";
                const year = Number(yearSeleccion?.value ?? 0);
                const grado = Number(gradoSeleccion?.value ?? 0);
                const seccion = Number(seccionSeleccion?.value ?? 0);
                let integrate = "";

                if (
                  item.codigoIntegrante == null ||
                  item.codigoIntegrante == ""
                ) {
                  integrate = "";
                  setSwPuntajeFomr1(false);
                } else {
                  integrate = item.codigoIntegrante;
                  setSwPuntajeFomr1(item.swPtjeFormativo);
                }

                if (item.swPtjeFormativo) {
                  setSumTotalEdita(item.puntaje + item.ptjeFormativo);
                } else {
                  setSumTotalEdita(item.puntaje);
                }

                setModoEdicion(index.toString());
                ListaAlumnoXGradoXSeccion(
                  local,
                  year,
                  grado,
                  seccion,
                  integrate
                );
              }}
              disabled={disablePermiso}
            >
              <TooltipIcon
                icon={
                  <Pencil
                    className={`${
                      disablePermiso
                        ? "text-gray-400"
                        : "text-blue-500 cursor-pointer hover:scale-110 transition-transform"
                    }`}
                  />
                }
                text={"Editar"}
              />
            </button>
          </td>
        </>
      );
    } else if (tipoVista == 3) {
      return modoEdicion === index.toString() ? (
        <>
          <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
          <td className="px-4 py-2 text-center">
            <DropdownSearch
              options={listaAulaEdit}
              value={aulaEditSeleccion}
              onChange={setAulaEditSeleccion}
              isClearable={false}
              isSearchable={false}
              disabled={disablePermiso}
            />
          </td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <CheckboxInput
              checked={swPuntajeFomr1}
              onChange={(v) => {
                setSwPuntajeFomr1(v);
                if (v) {
                  const ptjFormativo = listaPuntXPos.find(
                    (a) => a.orden == item.codigoOrden
                  );

                  setSumTotalEdita(
                    item.puntaje + ptjFormativo?.puntajeFormativo
                  );
                } else {
                  setSumTotalEdita(item.puntaje);
                }
              }}
            />
          </td>
          <td className="px-4 py-2 text-center">{sumTotalEdita}</td>
          <td className="text-center px-4 py-2">
            <button
              title="save"
              className="cursor-pointer"
              onClick={() => {
                if (item.idRegistro == 0) {
                  GuardarEdicion(item);
                } else {
                  ActualizarEdicion(item);
                }
              }}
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
          <td className="px-4 py-2 text-center">{item.nombreOrden}</td>
          <td className="px-4 py-2 text-center">{item.nombreAula}</td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <button>
              {item.swPtjeFormativo ? (
                <Check className="text-green-500 w-6 h-6" />
              ) : (
                <X className="text-red-500 w-6 h-6" />
              )}
            </button>
          </td>
          <td className="px-4 py-2 text-center">{item.total}</td>
          <td className="px-4 py-2 text-center">
            <button
              title="Editar"
              onClick={() => {
                const local = localSeleccion?.value.toString() ?? "";
                const year = Number(yearSeleccion?.value ?? 0);
                const grado = Number(gradoSeleccion?.value ?? 0);
                const seccion = Number(seccionSeleccion?.value ?? 0);

                if (
                  Number(item.codigoGrado ?? 0) <= 0 ||
                  Number(item.codigoSeccion ?? 0) <= 0
                ) {
                  setSwPuntajeFomr1(false);
                } else {
                  setSwPuntajeFomr1(item.swPtjeFormativo);
                }

                if (item.swPtjeFormativo) {
                  setSumTotalEdita(item.puntaje + item.ptjeFormativo);
                } else {
                  setSumTotalEdita(item.puntaje);
                }

                setModoEdicion(index.toString());
                ListaAulas(
                  local,
                  year,
                  grado,
                  seccion,
                  Number(item.codigoGrado ?? 0),
                  Number(item.codigoSeccion ?? 0)
                );
              }}
              disabled={disablePermiso}
            >
              <TooltipIcon
                icon={
                  <Pencil
                    className={`${
                      disablePermiso
                        ? "text-gray-400"
                        : "text-blue-500 cursor-pointer hover:scale-110 transition-transform"
                    }`}
                  />
                }
                text={"Editar"}
              />
            </button>
          </td>
        </>
      );
    } else if (tipoVista == 4) {
      return modoEdicion === index.toString() ? (
        <>
          <td className="px-4 py-2 text-center">
            {(paginaT - 1) * registrosPorPagina + index + 1}
          </td>
          <td className="px-4 py-2 text-center">
            <DropdownSearch
              options={listaAlumnosTipo1}
              value={alumnosTipo1}
              onChange={(v) => {
                setAlumnosTipo1(v ?? null);
                setAulaEditaNombre(
                  (v?.valorextra1 ?? "") + " " + (v?.valorextra2 ?? "")
                );
                setFamiliaEditaNombre(v?.valorextra3 ?? "");
                setGradoEdita(Number(v?.valorextra4 ?? 0));
                setSeccionEdita(Number(v?.valorextra5 ?? 0));
              }}
              isClearable={true}
              isSearchable={true}
              disabled={disablePermiso}
            />
          </td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <CheckboxInput
              checked={swPuntajeFomr1Edit}
              onChange={(v) => {
                setSwPuntajeFomr1Edit(v);
                if (v) {
                  setSumTotalEdita(
                    item.puntaje + puntXMerSeleccion?.puntajeFormativo
                  );
                } else {
                  setSumTotalEdita(item.puntaje);
                }
              }}
            />
          </td>
          <td className="px-4 py-2 text-center">{sumTotalEdita}</td>
          <td className="text-center px-4 py-2">
            <button
              title="save"
              className="cursor-pointer"
              onClick={() => {
                if (item.idRegistro == 0) {
                  GuardarEdicion(item);
                } else {
                  ActualizarEdicion(item);
                }
              }}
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
          <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
          <td className="px-4 py-2 text-center">{item.puntaje}</td>
          <td className="px-4 py-2 text-center">
            <button>
              {item.swPtjeFormativo ? (
                <Check className="text-green-500 w-6 h-6" />
              ) : (
                <X className="text-red-500 w-6 h-6" />
              )}
            </button>
          </td>
          <td className="px-4 py-2 text-center">{item.total}</td>
          <td className="px-4 py-2 text-center">
            <button
              title="Editar"
              onClick={() => {
                const local = localSeleccion?.value.toString() ?? "";
                const year = Number(yearSeleccion?.value ?? 0);
                const grado = Number(gradoSeleccion?.value ?? 0);
                const seccion = Number(seccionSeleccion?.value ?? 0);

                let integrate = "";

                if (
                  item.codigoIntegrante == null ||
                  item.codigoIntegrante == ""
                ) {
                  integrate = "";
                  setSwPuntajeFomr1Edit(false);
                } else {
                  integrate = item.codigoIntegrante;
                  setSwPuntajeFomr1Edit(item.swPtjeFormativo);
                }

                if (item.swPtjeFormativo) {
                  setSumTotalEdita(item.puntaje + item.ptjeFormativo);
                } else {
                  setSumTotalEdita(item.puntaje);
                }

                setModoEdicion(index.toString());

                ListaAlumnoXGradoXSeccion(
                  local,
                  year,
                  grado,
                  seccion,
                  integrate
                );
              }}
              disabled={disablePermiso}
            >
              <TooltipIcon
                icon={
                  <Pencil
                    className={`${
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
                  EliminarRegistro(item.idRegistro);
                });
                setMessageC("¿Seguro que deseas eliminar el puntaje?");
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
          </td>
        </>
      );
    } else if (tipoVista == 5) {
      return (
        <>
          <td className="px-4 py-2 text-center">
            {(paginaT - 1) * registrosPorPagina + index + 1}
          </td>
          <td className="px-4 py-2 text-center">{item.nombreIntegrante}</td>
          <td className="px-4 py-2 text-center">{item.nombreMotivoMerito}</td>
          <td className="px-4 py-2 text-center">
            {formatFecha(item.fechaRegistro)}
          </td>
          <td className="px-4 py-2 text-center">
            {disablePermiso ? (
              <button
                title={"Editar" + item.codigoActividad}
                aria-label="Editar actividad"
                onClick={() => {
                  setPuntajeTipo5(item);
                  setAccionModal(2);
                  setIsCrearOpen(true);
                }}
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
                  onClick={() => {
                    setPuntajeTipo5(item);
                    setAccionModal(2);
                    setIsCrearOpen(true);
                  }}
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
                      EliminarRegistro(item.idRegistro);
                    });
                    setMessageC("¿Seguro que deseas eliminar el puntaje?");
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
      );
    }
    return <></>;
  };

  async function GuardarEdicion(item: any) {
    if (tipoVista == 1) {
      const registro: GetListarRegistrarPuntajeTabla1Response = item;

      if (
        (alumnosTipo1?.value.toString() ?? "") == "" ||
        alumnosTipo1?.value == null
      ) {
        setErrorMessage("Seleccionar el alumno porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PostRegistrarRegistroPuntaje = {
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoGrado: gradoEdita,
          codigoSeccion: seccionEdita,
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoIntegrante: alumnosTipo1?.value.toString() ?? "",
          orden: registro.codigoOrden,
          puntaje: registro.puntaje,
          ptjeFormativo: swPuntajeFomr1 ? registro.ptjeFormativo : 0,
          codigoUsuario: user?.codigoUsuario ?? 0,
        };

        const data = await postRegistrarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
    } else if (tipoVista == 2) {
      const registro: GetListarRegistrarPuntajeTabla1Response = item;

      if (
        (alumnosTipo1?.value.toString() ?? "") == "" ||
        alumnosTipo1?.value == null
      ) {
        setErrorMessage("Seleccionar el alumno porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PostRegistrarRegistroPuntaje = {
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoGrado: Number(gradoSeleccion?.value ?? 0),
          codigoSeccion: Number(seccionSeleccion?.value ?? 0),
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoIntegrante: alumnosTipo1?.value.toString() ?? "",
          orden: registro.codigoOrden,
          puntaje: registro.puntaje,
          ptjeFormativo: swPuntajeFomr1 ? registro.ptjeFormativo : 0,
          codigoUsuario: user?.codigoUsuario ?? 0,
        };

        const data = await postRegistrarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
    } else if (tipoVista == 3) {
      const registro: GetListarRegistrarPuntajeTabla1Response = item;
      const grado = Number(gradoSeleccion?.value ?? 0);

      if (
        Number(aulaEditSeleccion?.valorextra3 ?? -1) <= 0 ||
        Number(aulaEditSeleccion?.valorextra4 ?? -1) <= 0
      ) {
        setErrorMessage("Seleccionar el aula porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PostRegistrarRegistroPuntaje = {
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoGrado: Number(aulaEditSeleccion?.valorextra3 ?? 0),
          codigoSeccion: Number(aulaEditSeleccion?.valorextra4 ?? 0),
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoIntegrante: grado == 0 ? "-1" : "",
          orden: registro.codigoOrden,
          puntaje: registro.puntaje,
          ptjeFormativo: swPuntajeFomr1 ? registro.ptjeFormativo : 0,
          codigoUsuario: user?.codigoUsuario ?? 0,
        };

        const data = await postRegistrarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
    } else if (tipoVista == 4) {
      if (
        (alumnosTipo1Guar?.value.toString() ?? "") == "" ||
        alumnosTipo1Guar?.value == null
      ) {
        setErrorMessage("Seleccionar el integrante porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PostRegistrarRegistroPuntaje = {
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoGrado: Number(gradoSeleccion?.value ?? 0),
          codigoSeccion: Number(seccionSeleccion?.value ?? 0),
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoIntegrante: alumnosTipo1Guar?.value.toString() ?? "",
          puntaje: puntXMerSeleccion?.puntaje ?? 0,
          ptjeFormativo: swPuntajeFomr1
            ? puntXMerSeleccion?.puntajeFormativo ?? 0
            : 0,
          codigoUsuario: user?.codigoUsuario ?? 0,
        };

        const data = await postRegistrarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
  }

  async function ActualizarEdicion(item: any) {
    if (tipoVista == 1) {
      const registro: GetListarRegistrarPuntajeTabla1Response = item;

      if (
        (alumnosTipo1?.value.toString() ?? "") == "" ||
        alumnosTipo1?.value == null
      ) {
        setErrorMessage("Seleccionar el alumno porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PutActualizarRegistroPuntaje = {
          idRegistro: Number(registro.idRegistro ?? 0),

          codigoYear: Number(yearSeleccion?.value ?? 0),
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoGrado: Number(alumnosTipo1?.valorextra4 ?? 0),
          codigoSeccion: Number(alumnosTipo1?.valorextra5 ?? 0),

          orden: registro.codigoOrden,
          codigoIntegrante: alumnosTipo1?.value.toString() ?? "",
          puntaje: registro.puntaje,
          ptjeFormativo: swPuntajeFomr1 ? sumTotalEdita - registro.puntaje : 0,
        };

        const data = await putActualizarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
    } else if (tipoVista == 2) {
      const registro: GetListarRegistrarPuntajeTabla1Response = item;

      if (
        (alumnosTipo1?.value.toString() ?? "") == "" ||
        alumnosTipo1?.value == null
      ) {
        setErrorMessage("Seleccionar el alumno porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PutActualizarRegistroPuntaje = {
          idRegistro: Number(registro.idRegistro ?? 0),

          codigoYear: Number(yearSeleccion?.value ?? 0),
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoGrado: Number(gradoSeleccion?.value ?? 0),
          codigoSeccion: Number(seccionSeleccion?.value ?? 0),

          orden: registro.codigoOrden,
          codigoIntegrante: alumnosTipo1?.value.toString() ?? "",
          puntaje: registro.puntaje,
          ptjeFormativo: swPuntajeFomr1 ? sumTotalEdita - registro.puntaje : 0,
        };

        const data = await putActualizarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
    } else if (tipoVista == 3) {
      const registro: GetListarRegistrarPuntajeTabla1Response = item;

      if (
        Number(aulaEditSeleccion?.valorextra3 ?? -1) <= 0 ||
        Number(aulaEditSeleccion?.valorextra4 ?? -1) <= 0
      ) {
        setErrorMessage("Seleccionar el aula porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PutActualizarRegistroPuntaje = {
          idRegistro: Number(registro.idRegistro ?? 0),

          codigoYear: Number(yearSeleccion?.value ?? 0),
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoGrado: Number(aulaEditSeleccion?.valorextra3 ?? 0),
          codigoSeccion: Number(aulaEditSeleccion?.valorextra4 ?? 0),

          orden: registro.codigoOrden,
          codigoIntegrante: registro.codigoIntegrante,
          puntaje: registro.puntaje,
          ptjeFormativo: swPuntajeFomr1 ? sumTotalEdita - registro.puntaje : 0,
        };

        const data = await putActualizarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
    } else if (tipoVista == 4) {
      const registro: GetListarRegistrarPuntajeTabla1Response = item;

      if (
        (alumnosTipo1?.value.toString() ?? "") == "" ||
        alumnosTipo1?.value == null
      ) {
        setErrorMessage("Seleccionar el alumno porfavor");
        setErrorType("error");
        setModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        const dataEnvio: PutActualizarRegistroPuntaje = {
          idRegistro: Number(registro.idRegistro ?? 0),

          codigoYear: Number(yearSeleccion?.value ?? 0),
          codigoLocal: localSeleccion?.value.toString() ?? "",
          codigoCategoria: Number(categoriaSeleccion?.value ?? 0),
          codigoActividad: Number(actividadSeleccion?.value ?? 0),
          codigoGrado: Number(gradoSeleccion?.value ?? 0),
          codigoSeccion: Number(seccionSeleccion?.value ?? 0),

          codigoIntegrante: alumnosTipo1?.value.toString() ?? "",
          puntaje: registro.puntaje,
          ptjeFormativo: swPuntajeFomr1Edit
            ? sumTotalEdita - registro.puntaje
            : 0,
        };

        const data = await putActualizarRegistroPuntaje(dataEnvio);

        if (data.success) {
          if (data.data?.rpta == 1) {
            ListaDatos();
            setModoEdicion("");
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
  }

  async function ListaPuntajeXPosicion() {
    const codigoYear = Number(yearSeleccion?.value ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";
    const codigoCategoria = Number(categoriaSeleccion?.value ?? 0);

    try {
      setListaPuntXPos([]);
      const data = await getListarPuntajeXPos(
        codigoYear,
        codigoLocal,
        codigoCategoria
      );

      if (data.data) {
        if (data.data.length < 3) {
          setErrorMessage(
            "No estan todas las posiciones registradas, porfavor registrarlas en 'Registro por Posición'"
          );
          setErrorType("error");
          setModalOpen(true);

          setGradoSeleccion(null);
          setSeccionSeleccion(null);
          setListaPuntXPos([]);
        } else {
          setListaPuntXPos(data.data);
        }
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
      setListaPuntXPos([]);
    }
  }

  async function ListaPuntajeXMerito() {
    const codigoYear = Number(yearSeleccion?.value ?? 0);
    const codigoLocal = localSeleccion?.value.toString() ?? "";

    try {
      setListaPuntXMer([]);
      const data = await getListarPuntajeXMer(codigoYear, codigoLocal);

      console.log("Merito", data);

      if (data.data) {
        const final = data.data.filter((a) => a.codigoCategoria == 1);
        let merito = final.find((a) => a.swDefecto);

        if (merito) {
          setListaPuntXMer(final);
          setPuntXMerSeleccion(merito);
        } else {
          setErrorMessage(
            "No se detecto puntaje por defecto, porfavor registrar uno en 'Registro por Merito'"
          );
          setErrorType("error");
          setModalOpen(true);

          setGradoSeleccion(null);
          setSeccionSeleccion(null);
          setListaPuntXMer([]);
          setPuntXMerSeleccion(null);
        }

        if (swPuntajeFomr1) {
          setSumTotalGuar(
            (puntXMerSeleccion?.puntaje ?? 0) +
              (puntXMerSeleccion?.puntajeFormativo ?? 0)
          );
        } else {
          setSumTotalGuar(puntXMerSeleccion?.puntaje ?? 0);
        }
      }
    } catch (error) {
      console.error("Error al obtener calendario:", error);
      setListaPuntXMer([]);
    }
  }

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Registro de Puntaje
      </h2>

      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600">
        {tipoVista == 5 ? (
          <>
            <CustomButton
              icon={
                <Plus
                  className="w-4 h-auto fill-white font-bold"
                  strokeWidth={6}
                />
              }
              color="green"
              className="w-auto font-bold"
              onClick={() => {
                const year = Number(yearSeleccion?.value ?? -1);
                const local = localSeleccion?.value.toString() ?? "";
                const categoria = Number(categoriaSeleccion?.value ?? -1);
                const actividad = Number(actividadSeleccion?.value ?? -1);
                const grado = Number(gradoSeleccion?.value ?? -1);
                const seccion = Number(seccionSeleccion?.value ?? -1);

                if (year <= 0) {
                  return;
                } else if (local == "" || local == null) {
                  return;
                } else if (categoria <= 0) {
                  return;
                } else if (actividad <= 0) {
                  return;
                } else if (grado <= 0) {
                  return;
                } else if (seccion <= 0) {
                  return;
                }

                setIsCrearOpen(true);
                setAccionModal(1);
              }}
              disabled={disablePermiso}
            >
              Crear
            </CustomButton>
          </>
        ) : (
          <>
            <span></span>
          </>
        )}

        {tipoVista == 0 ? (
          <>
            <span></span>
          </>
        ) : (
          <>
            <span>
              Mostrando {(paginaT - 1) * registrosPorPagina + 1}–
              {Math.min(
                paginaT * registrosPorPagina,
                listaPuntajeTabla1?.length ?? 0
              )}{" "}
              de {listaPuntajeTabla1?.length ?? 0} Puntajes
            </span>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4 mt-2">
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

        <div className="flex flex-col gap-1 w-full">
          <label className="text-sm font-medium text-slate-700">
            Categoria:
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

        <div className="flex flex-col gap-1 w-full">
          <label className="text-sm font-medium text-slate-700">
            Actividad:
          </label>
          <DropdownSearch
            options={listaActividad}
            value={actividadSeleccion}
            onChange={setActividadSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
            includeSelectOption={true}
          />
        </div>

        <div className="flex flex-col gap-1 w-full">
          <label className="text-sm font-medium text-slate-700">Grado:</label>
          <DropdownSearch
            options={listaGrado}
            value={gradoSeleccion}
            onChange={setGradoSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
            includeSelectOption={true}
          />
        </div>

        <div className="flex flex-col gap-1 w-full">
          <label className="text-sm font-medium text-slate-700">Sección:</label>
          <DropdownSearch
            options={listaSeccion}
            value={seccionSeleccion}
            onChange={setSeccionSeleccion}
            className="w-full"
            isSearchable={false}
            isClearable={false}
            includeSelectOption={true}
          />
        </div>
      </div>

      <Table
        thead={<thead>{renderThead()}</thead>}
        data={listaPuntajeTabla1}
        renderRow={(item, index) => renderBody(item, index)}
        extraRow={renderExtraRow()}
        pagina={paginaT}
        pageSize={registrosPorPagina}
        onPageChange={setPaginaT}
      />

      {isCrearOpen && (
        <EdicionRegPuntTip5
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
          regPuntaje={puntajeTipo5}
          codigoAccion={accionModal}
          dataLocal={localSeleccion}
          dataYear={yearSeleccion}
          dataGrado={gradoSeleccion}
          dataSeccion={seccionSeleccion}
          dataActividad={actividadSeleccion}
          dataCagtegoria={categoriaSeleccion}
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

export default ListarRegistroPuntaje;
