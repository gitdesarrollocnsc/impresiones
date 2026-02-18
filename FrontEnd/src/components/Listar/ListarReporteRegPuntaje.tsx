import React, { useMemo, useState, useEffect } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";
import type { OptionType } from "../../libreria/componentes/DropdownSearch";
import type {
  GetListarMesesResponse,
  GetListarYearXCicloResponse,
} from "../../models/General";
import {
  getListarMeses,
  getListarYearXCiclo,
} from "../../services/GeneralService";
import { useAuth } from "../../hooks/useAuth";
import DropdownSearch from "../../libreria/componentes/DropdownSearch";
import type {
  GetListarPuntajeTotalXDiaResponse,
  GetListarPuntajeTotalXMesResponse,
  GetListarPuntajeTotalXTrimestreResponse,
  GetListarPuntajeTotalXYearResponse,
} from "../../models/ReportePuntaje";
import {
  getListarReportePuntajeXDia,
  getListarReportePuntajeXMes,
  getListarReportePuntajeXTrimestre,
  getListarReportePuntajeXYear,
} from "../../services/ReportePuntajeService";

type Categoria = "Estrellas" | "Corona" | "Montaña" | "Espada";
const CATEGORIES: Categoria[] = ["Estrellas", "Corona", "Montaña", "Espada"];

type Values = Record<Categoria, number>;

const GRADIENT: Record<
  Categoria,
  { from: string; to: string; border: string }
> = {
  Estrellas: { from: "#FFF59D", to: "#D4D700", border: "#B9BE00" },
  Corona: { from: "#FF8A80", to: "#E00000", border: "#B00000" },
  Montaña: { from: "#A5D6A7", to: "#00A651", border: "#008A43" },
  Espada: { from: "#90CAF9", to: "#2E5CB8", border: "#244A96" },
};

function buildOption(title: string, values: Values) {
  const seriesData = CATEGORIES.map((c) => ({
    value: values[c],
    itemStyle: {
      color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
        { offset: 0, color: GRADIENT[c].from },
        { offset: 1, color: GRADIENT[c].to },
      ]),
      borderColor: GRADIENT[c].border,
      borderWidth: 1,
      shadowBlur: 10,
      shadowOffsetX: 2,
      shadowOffsetY: 2,
      shadowColor: "rgba(0,0,0,0.25)",
      borderRadius: [0, 6, 6, 0],
    },
    label: {
      show: true,
      position: "inside",
      formatter: "{c}",
      color: "#111",
      backgroundColor: "#fff",
      borderColor: "#cfcfcf",
      borderWidth: 1,
      padding: [2, 6],
      borderRadius: 3,
    },
  }));

  return {
    backgroundColor: "#fff",
    title: {
      text: title,
      left: "center",
      top: 8,
      textStyle: { fontSize: 16, fontWeight: 600 },
    },
    grid: { left: 80, right: 20, top: 55, bottom: 30 },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: {
      type: "value",
      splitLine: { show: true, lineStyle: { color: "#e9e9e9" } },
      axisLine: { lineStyle: { color: "#bdbdbd" } },
      axisLabel: { color: "#444" },
    },
    yAxis: {
      type: "category",
      data: CATEGORIES,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: "#bdbdbd" } },
      axisLabel: { color: "#444" },
    },
    series: [
      {
        type: "bar",
        data: seriesData,
        barWidth: 22,
        emphasis: { focus: "series" },
      },
    ],
    animation: false,
  };
}

const ChartCard = React.memo(function ChartCard({
  option,
  footer,
}: {
  option: any;
  footer?: React.ReactNode;
}) {
  return (
    <div style={{ border: "1px solid #d9d9d9", background: "#fff" }}>
      <div style={{ padding: 10 }}>
        <ReactECharts
          option={option}
          notMerge={true}
          lazyUpdate={true}
          style={{ height: 260, width: "100%" }}
          opts={{ renderer: "canvas" }}
        />
        {footer ? <div style={{ marginTop: 6 }}>{footer}</div> : null}
      </div>
    </div>
  );
});

export default function ListaReporteRegPuntaje() {
  // ===== NUEVO (API Periodos) =====
  const [listaYearXCiclo, setListaYearXCiclo] = useState<OptionType[]>([]);
  const [yearXCicloSeleccion, setYearXCicloSeleccion] =
    useState<OptionType | null>(null);

  //Lista Meses
  const [listaMeses, setListaMeses] = useState<OptionType[]>([]);
  const [mesesSeleccion, setMesesSeleccion] = useState<OptionType | null>(null);

  //Lista Puntajes
  const [listaPuntajeXDia, setListaPuntajeXDia] = useState<
    GetListarPuntajeTotalXDiaResponse[]
  >([]);
  const [listaPuntajeXMes, setListaPuntajeXMes] = useState<
    GetListarPuntajeTotalXMesResponse[]
  >([]);
  const [listaPuntajeXTriMes, setListaPuntajeXTriMes] = useState<
    GetListarPuntajeTotalXTrimestreResponse[]
  >([]);
  const [listaPuntajeXYear, setListaPuntajeXYear] = useState<
    GetListarPuntajeTotalXYearResponse[]
  >([]);

  const { user } = useAuth();

  //DropDown Year
  async function ListaYearXCiclo(codigoLocal: string) {
    try {
      const data = await getListarYearXCiclo(codigoLocal);

      const adaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListarYearXCicloResponse) => ({
          value: a.idYearXCiclo, // 🔑 mantiene string
          label: a.nombreCiclo,
          valorextra1: a.fechaInicio.toString(),
          valorextra2: a.fechaFin.toString(),
        })
      );

      setListaYearXCiclo(adaptados);
      setYearXCicloSeleccion(adaptados[0]);
    } catch (error) {
      console.error("Error al obtener lista year por ciclo:", error);
      setListaYearXCiclo([]);
      setYearXCicloSeleccion(null);
    }
  }

  //DropDown Meses
  async function ListaMesesRegistro() {
    try {
      const data = await getListarMeses();

      const adaptados: OptionType[] = (data.data ?? []).map(
        (a: GetListarMesesResponse) => ({
          value: a.codigoMes, // 🔑 mantiene string
          label: a.nombreMes,
        })
      );

      setListaMeses(adaptados);
      setMesesSeleccion(adaptados[0]);
    } catch (error) {
      console.error("Error al obtener lista meses:", error);
      setListaMeses([]);
      setMesesSeleccion(null);
    }
  }

  //Data Dia
  async function ListaPuntajeXDias() {
    try {
      const data = await getListarReportePuntajeXDia();

      if (data.data) {
        setListaPuntajeXDia(data.data);
      }
    } catch (error) {
      console.error("Error al obtener lista Puntaje por dia:", error);
      setListaPuntajeXDia([]);
    }
  }

  const puntajeDiaValues: Values = useMemo(() => {
    const inicial: Values = {
      Estrellas: 0,
      Corona: 0,
      Montaña: 0,
      Espada: 0,
    };

    listaPuntajeXDia.forEach((item) => {
      const equipo = item.nombreEquipo as Categoria;

      if (equipo in inicial) {
        inicial[equipo] = item.total ?? 0;
      }
    });

    return inicial;
  }, [listaPuntajeXDia]);

  const fechaHoy = useMemo(() => {
    return new Date().toLocaleDateString("es-PE");
  }, []);

  //Data Mes
  async function ListaPuntajeXMes() {
    const codigoMes = Number(mesesSeleccion?.value ?? 0);

    try {
      const data = await getListarReportePuntajeXMes(codigoMes);

      if (data.data) {
        setListaPuntajeXMes(data.data);
      }
    } catch (error) {
      console.error("Error al obtener lista Puntaje por mes:", error);
      setListaPuntajeXMes([]);
    }
  }

  const puntajeMesValues: Values = useMemo(() => {
    const inicial: Values = {
      Estrellas: 0,
      Corona: 0,
      Montaña: 0,
      Espada: 0,
    };

    listaPuntajeXMes.forEach((item) => {
      const equipo = item.nombreEquipo as Categoria;

      if (equipo in inicial) {
        inicial[equipo] = item.total ?? 0;
      }
    });

    return inicial;
  }, [listaPuntajeXMes]);

  //Data Tri mestral
  async function ListaPuntajeXTrMestre() {
    const codigoPeriodo = Number(yearXCicloSeleccion?.value ?? 0);

    try {
      const data = await getListarReportePuntajeXTrimestre(codigoPeriodo);

      if (data.data) {
        setListaPuntajeXTriMes(data.data);
      }
    } catch (error) {
      console.error("Error al obtener lista Puntaje por tri mestre:", error);
      setListaPuntajeXTriMes([]);
    }
  }

  const puntajeTrimestreValues: Values = useMemo(() => {
    const inicial: Values = {
      Estrellas: 0,
      Corona: 0,
      Montaña: 0,
      Espada: 0,
    };

    listaPuntajeXTriMes.forEach((item) => {
      const equipo = item.nombreEquipo as Categoria;

      if (equipo in inicial) {
        inicial[equipo] = item.total ?? 0;
      }
    });

    return inicial;
  }, [listaPuntajeXTriMes]);

  //Data Year
  async function ListaPuntajeXYear() {
    try {
      const data = await getListarReportePuntajeXYear();

      if (data.data) {
        setListaPuntajeXYear(data.data);
      }
    } catch (error) {
      console.error("Error al obtener lista Puntaje por año:", error);
      setListaPuntajeXYear([]);
    }
  }

  const puntajeYearValues: Values = useMemo(() => {
    const inicial: Values = {
      Estrellas: 0,
      Corona: 0,
      Montaña: 0,
      Espada: 0,
    };

    listaPuntajeXYear.forEach((item) => {
      const equipo = item.nombreEquipo as Categoria;

      if (equipo in inicial) {
        inicial[equipo] = item.total ?? 0;
      }
    });

    return inicial;
  }, [listaPuntajeXYear]);

  const yearActual = useMemo(() => new Date().getFullYear(), []);

  //Traer Datos
  useEffect(() => {
    ListaPuntajeXDias();
    ListaPuntajeXYear();
    ListaYearXCiclo(user?.codigoCentroCosto.toString() ?? ""); // tu CodigoLocal real
    ListaMesesRegistro();
  }, []);

  useEffect(() => {
    if (mesesSeleccion?.value) {
      ListaPuntajeXMes();
    }
  }, [mesesSeleccion]);

  useEffect(() => {
    if (yearXCicloSeleccion?.value && user?.codigoCentroCosto) {
      ListaPuntajeXTrMestre();
    }
  }, [yearXCicloSeleccion]);

  //Puntaje por dia
  const optDia = useMemo(
    () => buildOption(`Puntaje del día: ${fechaHoy}`, puntajeDiaValues),
    [fechaHoy, puntajeDiaValues]
  );

  //Puntaje Mes
  const optMes = useMemo(
    () =>
      buildOption(
        `Puntaje del mes: ${mesesSeleccion?.label ?? ""} ${yearActual}`,
        puntajeMesValues
      ),
    [mesesSeleccion, puntajeMesValues, yearActual]
  );

  //Puntaje Trimestral
  const optTrim = useMemo(() => {
    if (!yearXCicloSeleccion) {
      return buildOption("Puntaje del trimestre", {
        Estrellas: 0,
        Corona: 0,
        Montaña: 0,
        Espada: 0,
      });
    }

    return buildOption(
      `Puntaje del trimestre: ${yearXCicloSeleccion.label}`,
      puntajeTrimestreValues
    );
  }, [yearXCicloSeleccion, puntajeTrimestreValues]);

  //Puntaje Anual
  const optAnual = useMemo(
    () => buildOption(`Puntaje anual: ${yearActual}`, puntajeYearValues),
    [yearActual, puntajeYearValues]
  );

  return (
    <div className="w-full px-2 md:px-4">
      <h2 className="p-2 font-semibold text-lg border-b border-gray-300">
        Reporte de puntuación
      </h2>

      <div className="flex justify-between flex-wrap items-center mt-2 text-sm text-gray-600"></div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-[320px]">
        <ChartCard option={optDia} />

        <ChartCard
          option={optMes}
          footer={
            <div className="flex items-center justify-center gap-2">
              <strong>Mes:</strong>
              <DropdownSearch
                options={listaMeses}
                value={mesesSeleccion}
                onChange={setMesesSeleccion}
                placeholder="Seleccione una opción"
                isClearable={false}
                isSearchable={false}
                includeSelectOption={false}
              />
            </div>
          }
        />

        <ChartCard
          option={optTrim}
          footer={
            <div className="flex items-center justify-center gap-2">
              <strong>Periodo:</strong>
              <DropdownSearch
                options={listaYearXCiclo}
                value={yearXCicloSeleccion}
                onChange={setYearXCicloSeleccion}
                placeholder="Seleccione una opción"
                isClearable={false}
                isSearchable={false}
                includeSelectOption={false}
              />
            </div>
          }
        />

        <ChartCard option={optAnual} />
      </div>
    </div>
  );
}
