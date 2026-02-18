import type { OptionType } from "../../../../libreria/componentes/DropdownSearch";

type Flags = {
  tipoActividad: string; // valorextra5
  competencia: string; // valorextra1
  multiPunto: string; // valorextra2
  selectivo: string; // valorextra3
  ambito: string; // valorextra4
};

function getFlags(actividad?: OptionType | null): Flags | null {
  if (!actividad) return null;

  return {
    tipoActividad: actividad.valorextra5 ?? "",
    competencia: actividad.valorextra1 ?? "",
    multiPunto: actividad.valorextra2 ?? "",
    selectivo: actividad.valorextra3 ?? "",
    ambito: actividad.valorextra4 ?? "",
  };
}

/**
 * MISMO comportamiento que tu useEffect gigante:
 * - Si no hay actividad/grado/seccion válidos => 0
 * - Retorna 1..5 según combinaciones de flags
 */
export function calcularTipoVista(
  actividad: OptionType | null,
  grado: OptionType | null,
  seccion: OptionType | null
): number {
  const gradoOk = Number(grado?.value ?? -1) > -1;
  const seccionOk = Number(seccion?.value ?? -1) > -1;
  const actividadOk = Number(actividad?.value ?? -1) > -1;

  if (!actividad || !gradoOk || !seccionOk || !actividadOk) return 0;

  const f = getFlags(actividad);
  if (!f) return 0;

  // === Traducción fiel del árbol actual ===
  if (f.tipoActividad === "1") {
    if (f.competencia === "1") {
      if (f.multiPunto === "0" && f.selectivo === "0") {
        if (f.ambito === "1") return 1;
        if (f.ambito === "2") return 2;
      }
      // otros caminos en tu árbol actual quedan en 0
      return 0;
    }

    if (f.competencia === "0") {
      if (f.multiPunto === "1" && f.selectivo === "0") {
        if (f.ambito === "2") return 5; // tu código asigna 5 aquí
      }
      if (f.multiPunto === "0" && f.selectivo === "0") {
        if (f.ambito === "2") return 4; // tu código asigna 4 aquí
      }
      return 0;
    }

    return 0;
  }

  if (f.tipoActividad === "2") {
    if (f.competencia === "1") {
      if (f.multiPunto === "0" && f.selectivo === "0") {
        if (f.ambito === "1") return 3;
      }
      return 0;
    }

    if (f.competencia === "0") {
      if (f.multiPunto === "0" && f.selectivo === "0") {
        if (f.ambito === "1") return 3; // tu código también asigna 3 aquí
      }
      return 0;
    }

    return 0;
  }

  return 0;
}
