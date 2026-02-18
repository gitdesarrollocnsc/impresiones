import { useEffect, useMemo, useState, useCallback } from "react";
import type { OptionType } from "../../../../libreria/componentes/DropdownSearch";
import { useAuth } from "../../../../hooks/useAuth";
import { calcularTipoVista } from "../domain/tipoVista";
import { COD_PAGINAS } from "../../../../config/codigoPagina";
import { COD_GRUPO } from "../../../../utils/CodigoGrupo";
import { getValidaPermiso } from "../../../../services/PermisosService";

// services
import {
  getListarYear,
  getListarLocal,
  getListarCategorias,
  getListarGradoRegPunt,
  getListarSeccion,
} from "../../../../services/GeneralService";

import { getListarConfigActividadesXCategoriaXLocal } from "../../../../services/ActividadService";

import {
  getListarRegistroPuntajeTabla1,
  getListarRegistroPuntajeTabla2,
  getListarRegistroPuntajeTabla3,
  getListarRegistroPuntajeTabla4,
  getListarRegistroPuntajeTabla5,
} from "../../../../services/RegistroPuntajeService";

import {
  getListarPuntajeXPos,
  getListarPuntajeXMer,
} from "../../../../services/PuntajeService";
import type { GetListarPuntajeXPosicionesResponse } from "../../../../models/PuntajeXPosicion";

type Filtros = {
  year: OptionType | null;
  local: OptionType | null;
  categoria: OptionType | null;
  actividad: OptionType | null;
  grado: OptionType | null;
  seccion: OptionType | null;
};

export function useRegistroPuntajeController() {
  const { user } = useAuth();

  // paginator
  const [paginaT, setPaginaT] = useState(1);
  const registrosPorPagina = 10;

  // UI general
  const [loading, setLoading] = useState(false);
  const [disablePermiso, setDisablePermiso] = useState(false);

  // errores/modales
  const [errorMessage, setErrorMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errorType, setErrorType] = useState<"warning" | "error" | "aprobado">(
    "error"
  );

  // combos
  const [listaYear, setListaYear] = useState<OptionType[]>([]);
  const [listaLocal, setListaLocal] = useState<OptionType[]>([]);
  const [listaCategoria, setListaCategoria] = useState<OptionType[]>([]);
  const [listaActividad, setListaActividad] = useState<OptionType[]>([]);
  const [listaGrado, setListaGrado] = useState<OptionType[]>([]);
  const [listaSeccion, setListaSeccion] = useState<OptionType[]>([]);

  // filtros agrupados
  const [filtros, setFiltros] = useState<Filtros>({
    year: null,
    local: null,
    categoria: null,
    actividad: null,
    grado: null,
    seccion: null,
  });

  // datos
  const [rows, setRows] = useState<any[]>([]);
  const [listaPuntXPos, setListaPuntXPos] = useState<
    GetListarPuntajeXPosicionesResponse[]
  >([]);
  const [listaPuntXMer, setListaPuntXMer] = useState<
    GetListarPuntajeXPosicionesResponse[]
  >([]);
  const [puntXMerSeleccion, setPuntXMerSeleccion] =
    useState<GetListarPuntajeXPosicionesResponse | null>(null);

  // tipoVista derivado (fuente de verdad)
  const tipoVista = useMemo(() => {
    return calcularTipoVista(filtros.actividad, filtros.grado, filtros.seccion);
  }, [filtros.actividad, filtros.grado, filtros.seccion]);

  // ===== helpers =====
  const showError = useCallback(
    (msg: string, type: "warning" | "error" | "aprobado" = "error") => {
      setErrorMessage(msg);
      setErrorType(type);
      setModalOpen(true);
    },
    []
  );

  const setFiltro = useCallback(
    <K extends keyof Filtros>(key: K, value: Filtros[K]) => {
      setFiltros((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // ===== permisos =====
  const validaPermisos = useCallback(async () => {
    try {
      const dataP = await getValidaPermiso(
        user?.codigoCentroCosto,
        COD_PAGINAS.REGPUNTAJE,
        Number(user?.codigoGrupo ?? 0)
      );

      if ((dataP.data?.length ?? 0) <= 0) {
        setDisablePermiso(true);
        showError("No posee permisos para editar", "warning");
      } else {
        setDisablePermiso(false);
      }
    } catch {
      // si falla permiso, por seguridad bloquea edición
      setDisablePermiso(true);
    }
  }, [user, showError]);

  // regla: solo año actual editable
  useEffect(() => {
    if (!filtros.year) return;
    const currentYear = new Date().getFullYear();
    const selectedYear = Number(filtros.year.value);
    if (selectedYear !== currentYear) {
      setDisablePermiso(true);
    } else {
      validaPermisos();
    }
  }, [filtros.year, validaPermisos]);

  // ===== carga inicial =====
  useEffect(() => {
    if (!user) return;
    validaPermisos();
    cargarYear();
    cargarLocal();
    cargarCategoria();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  async function cargarYear() {
    try {
      const data = await getListarYear();
      const years = (data.data ?? []).map((a) => ({
        value: a.codigoYear,
        label: String(a.codigoYear),
      }));
      setListaYear(years);

      const currentYear = new Date().getFullYear();
      const yearActual =
        years.find((y) => y.value === currentYear) ?? years[0] ?? null;
      setFiltro("year", yearActual);
    } catch {
      setListaYear([]);
      setFiltro("year", null);
    }
  }

  async function cargarLocal() {
    try {
      const data = await getListarLocal();
      const locals = (data.data ?? [])
        .filter((a) => Number(a.codigoLocal ?? 0) > 0)
        .map((a) => ({ value: a.codigoLocal, label: a.descripcion }));
      setListaLocal(locals);

      const grupo = Number(user?.codigoGrupo ?? -1);
      if (
        [COD_GRUPO.ALUMNO, COD_GRUPO.PROFESOR, COD_GRUPO.SUBDIRECTOR].includes(
          grupo
        )
      ) {
        setFiltro(
          "local",
          locals.find((e) => e.value == user?.codigoCentroCosto) ?? null
        );
      }
    } catch {
      setListaLocal([]);
      setFiltro("local", null);
    }
  }

  async function cargarCategoria() {
    try {
      const data = await getListarCategorias();
      const cats = (data.data ?? [])
        .filter((a) => a.codigoCategoria > 0)
        .map((a) => ({
          value: a.codigoCategoria,
          label: a.nombreCategoria,
          valorextra1: a.swDefecto ? "1" : "0",
        }));
      setListaCategoria(cats);

      const def = cats.find((c) => c.valorextra1 === "1") ?? null;
      if (def) setFiltro("categoria", def);
    } catch {
      setListaCategoria([]);
      setFiltro("categoria", null);
    }
  }

  // ===== encadenamientos de combos =====
  useEffect(() => {
    // cuando cambia local o actividad: actualizar grado/seccion (igual que tu código)
    if (filtros.local && Number(filtros.actividad?.value ?? 0) > 0) {
      cargarGrado(filtros.local.value.toString());
      cargarSeccion(filtros.local.value.toString());
    }
  }, [filtros.local, filtros.actividad]);

  useEffect(() => {
    // cuando cambia categoria y local: actividades x categoria x local
    if (filtros.categoria && filtros.local) {
      cargarActividades(
        filtros.local.value.toString(),
        Number(filtros.categoria.value)
      );
    }
  }, [filtros.categoria, filtros.local]);

  useEffect(() => {
    // cuando cambia actividad: reset de grado/seccion/alumnos (igual a tu código)
    if (!filtros.actividad) return;
    setFiltro("grado", null);
    setFiltro("seccion", null);

    if (Number(filtros.actividad.value ?? -1) === -1) {
      setListaGrado([]);
      setListaSeccion([]);
    }
  }, [filtros.actividad]);

  async function cargarActividades(
    codigoLocal: string,
    codigoCategoria: number
  ) {
    try {
      const data = await getListarConfigActividadesXCategoriaXLocal(
        codigoLocal,
        codigoCategoria
      );
      const acts = (data.data ?? []).map((a) => ({
        value: a.codigoActividad,
        label: a.nombreActividad,
        valorextra1: a.swCompetencia ? "1" : "0",
        valorextra2: a.swMultiPunto ? "1" : "0",
        valorextra3: a.swPuntajeSelectivo ? "1" : "0",
        valorextra4: String(a.codigoAmbito),
        valorextra5: String(a.codigoTipoActividad),
      }));
      setListaActividad(acts);
      setFiltro("actividad", null);
    } catch {
      setListaActividad([]);
      setFiltro("actividad", null);
    }
  }

  async function cargarGrado(codLocal: string) {
    try {
      const data = await getListarGradoRegPunt(codLocal);
      let grados = (data.data ?? []).map((a) => ({
        value: a.codigoGrado,
        label: a.descripcionGrado,
        valorextra1: a.nombreGrado,
      }));

      const ambito = filtros.actividad?.valorextra4;
      if (ambito === "1")
        grados = grados.filter((g) => Number(g.value ?? -1) === 0);
      if (ambito === "2" || ambito === "3")
        grados = grados.filter((g) => Number(g.value ?? -1) > 0);

      setListaGrado(grados);
    } catch {
      setListaGrado([]);
    }
  }

  async function cargarSeccion(codigoLocal: string) {
    try {
      const data = await getListarSeccion(codigoLocal);
      let secciones = (data.data ?? []).map((a) => ({
        value: a.codigoSeccion,
        label: a.nombreSeccion,
      }));

      const ambito = filtros.actividad?.valorextra4;
      if (ambito === "1")
        secciones = secciones.filter((s) => Number(s.value ?? -1) === 0);
      if (ambito === "2")
        secciones = secciones.filter((s) => Number(s.value ?? -1) > 0);

      setListaSeccion(secciones);
    } catch {
      setListaSeccion([]);
    }
  }

  // ===== data loader (equivalente a ListaDatos, pero limpio) =====
  const cargarDatos = useCallback(async () => {
    const year = Number(filtros.year?.value ?? 0);
    const local = filtros.local?.value?.toString() ?? "";
    const grado = Number(filtros.grado?.value ?? 0);
    const seccion = Number(filtros.seccion?.value ?? 0);
    const categoria = Number(filtros.categoria?.value ?? 0);
    const actividad = Number(filtros.actividad?.value ?? 0);

    // validaciones EXACTAS como tu código
    if (Number(local) <= 0 || actividad < 0 || grado < 0 || seccion < 0) {
      setRows([]);
      return;
    }

    const envio = {
      codigoActividad: actividad,
      codigoCategoria: categoria,
      codigoGrado: grado,
      codigoLocal: local,
      codigoSeccion: seccion,
      codigoYear: year,
    };

    try {
      setPaginaT(1);
      setRows([]);

      if (tipoVista === 1) {
        const data = await getListarRegistroPuntajeTabla1(envio);
        if (data.data) {
          await cargarPuntajeXPosicion(year, local, categoria);
          setRows(data.data);
        }
        return;
      }

      if (tipoVista === 2) {
        const data = await getListarRegistroPuntajeTabla2(envio);
        if (data.data) {
          await cargarPuntajeXPosicion(year, local, categoria);
          setRows(data.data);
        }
        return;
      }

      if (tipoVista === 3) {
        const data = await getListarRegistroPuntajeTabla3(envio);
        if (data.data) {
          await cargarPuntajeXPosicion(year, local, categoria);
          setRows(data.data);
        }
        return;
      }

      if (tipoVista === 4) {
        const data = await getListarRegistroPuntajeTabla4(envio);
        if (data.success) {
          await cargarPuntajeXMerito(year, local);
          // aquí también llamabas a ListaAlumnoXGradoXSeccionGuardar; lo reinsertamos luego en su “Tipo4 Controller”
          if (data.data) setRows(data.data);
        }
        return;
      }

      if (tipoVista === 5) {
        const data = await getListarRegistroPuntajeTabla5(envio);
        if (data.data) setRows(data.data);
        return;
      }

      setRows([]);
    } catch {
      setRows([]);
    }
  }, [filtros, tipoVista]);

  async function cargarPuntajeXPosicion(
    codigoYear: number,
    codigoLocal: string,
    codigoCategoria: number
  ) {
    try {
      setListaPuntXPos([]);
      const data = await getListarPuntajeXPos(
        codigoYear,
        codigoLocal,
        codigoCategoria
      );

      if (data.data) {
        if (data.data.length < 3) {
          showError(
            "No estan todas las posiciones registradas, porfavor registrarlas en 'Registro por Posición'",
            "error"
          );
          setFiltro("grado", null);
          setFiltro("seccion", null);
          setListaPuntXPos([]);
        } else {
          setListaPuntXPos(data.data);
        }
      }
    } catch {
      setListaPuntXPos([]);
    }
  }

  async function cargarPuntajeXMerito(codigoYear: number, codigoLocal: string) {
    try {
      setListaPuntXMer([]);
      const data = await getListarPuntajeXMer(codigoYear, codigoLocal);

      if (data.data) {
        const final = data.data.filter((a) => a.codigoCategoria == 1);
        const merito = final.find((a) => a.swDefecto);

        if (merito) {
          setListaPuntXMer(final);
          setPuntXMerSeleccion(merito);
        } else {
          showError(
            "No se detecto puntaje por defecto, porfavor registrar uno en 'Registro por Merito'",
            "error"
          );
          setFiltro("grado", null);
          setFiltro("seccion", null);
          setListaPuntXMer([]);
          setPuntXMerSeleccion(null);
        }
      }
    } catch {
      setListaPuntXMer([]);
    }
  }

  // recarga automática cuando filtros listos (igual a tu useEffect “ready”)
  useEffect(() => {
    const ready =
      filtros.year &&
      filtros.local &&
      filtros.grado &&
      filtros.seccion &&
      filtros.categoria &&
      filtros.actividad;
    if (!ready) return;
    cargarDatos();
  }, [
    cargarDatos,
    filtros.year,
    filtros.local,
    filtros.grado,
    filtros.seccion,
    filtros.categoria,
    filtros.actividad,
    tipoVista,
  ]);

  return {
    // estado y setState expuestos a UI
    user,
    paginaT,
    setPaginaT,
    registrosPorPagina,

    loading,
    disablePermiso,

    errorMessage,
    errorType,
    modalOpen,
    setModalOpen,

    listaYear,
    listaLocal,
    listaCategoria,
    listaActividad,
    listaGrado,
    listaSeccion,
    filtros,
    setFiltro,
    tipoVista,

    rows,
    listaPuntXPos,
    listaPuntXMer,
    puntXMerSeleccion,

    // acciones para UI
    recargar: cargarDatos,
    showError,
  };
}
