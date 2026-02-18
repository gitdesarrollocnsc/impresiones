import {
  jsPDF,
  autoTable,
  addLogo,
  formatDate,
} from "../libreria/utils/pdfBase";
import type { GetListaActividadesResponse } from "../models/Actividades";
import type { GetListaCapitanesResponse } from "../models/Capitanes";
import type { GetListaConfigActividadesResponse } from "../models/Configuracion";
import type { GetListarCoordinadorResponse } from "../models/Coordinadores";
import type { GetListaFamiliasResponse } from "../models/Familias";
import type { GetListarPuntajeXMeritoResponse } from "../models/PuntajeXMerito";
import type { GetListarPuntajeXPosicionesResponse } from "../models/PuntajeXPosicion";

export async function generarPDFActividades(
  actividades: GetListaActividadesResponse[],
  logo: string,
  usuarioNombre: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  await addLogo(doc, logo, 5, 5, 35);

  doc.setFontSize(16);
  doc.text("REPORTE DE ACTIVIDADES", pageWidth / 2, 22, { align: "center" });

  doc.setFontSize(12);
  doc.text(`Fecha: ${formatDate()}`, pageWidth - 14, 35, { align: "right" });

  autoTable(doc, {
    startY: 45,
    head: [["#", "Categoría", "Actividad", "Motivo Puntaje", "Estado"]],
    body: actividades.map((item, index) => [
      index + 1,
      item.nombreCategoria,
      item.nombreActividad,
      item.nombreMotivoPuntaje,
      item.swActividad ? "Activo" : "Inactivo",
    ]),
    theme: "grid",
    styles: {
      fontSize: 9,
      cellPadding: 3,
      valign: "middle",
    },
    headStyles: {
      fillColor: [139, 69, 19],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: 10 }, // #
      1: { cellWidth: 30 }, // Categoría
      2: { cellWidth: 100 }, // Actividad (REDUCIDA)
      3: { cellWidth: 40 }, // Motivo Puntaje
      4: {
        cellWidth: 18, // Estado (suficiente para "Inactivo")
        halign: "center",
        overflow: "linebreak", // evita cortes raros
      },
    },
    margin: { left: 5, right: 5 },
  });

  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);

    // Izquierda
    doc.text(
      "Elaborado por:\nÁrea de Tecnologías de Información",
      6,
      pageHeight - 12,
      { align: "left" }
    );

    // Derecha (alineado a la izquierda pero posicionado a la derecha)
    doc.text(
      `Fecha y hora de creación:\n${formatDateTime()}`,
      pageWidth - 6,
      pageHeight - 12,
      { align: "right" }
    );

    // Centro (numeración)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  doc.save(`reporte_actividades_${timestamp}.pdf`);
}

export async function generarPDFCapitanes(
  capitanes: GetListaCapitanesResponse[],
  logo: string,
  usuarioNombre: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  await addLogo(doc, logo, 5, 5, 35);

  doc.setFontSize(16);
  doc.text("REPORTE DE CAPITANES", pageWidth / 2, 22, { align: "center" });

  doc.setFontSize(12);
  doc.text(`Fecha: ${formatDate()}`, pageWidth - 14, 35, { align: "right" });

  autoTable(doc, {
    startY: 45,
    head: [["#", "Local", "Grado", "Categoria", "Familia", "Capitán"]],
    body: capitanes.map((item, index) => [
      index + 1,
      item.nombreLocal,
      item.nombreGrado,
      item.nombreCategoria,
      item.nombreFamilia,
      item.nombreIntegrante,
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [139, 69, 19],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    margin: { left: 5, right: 5 },
  });

  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);

    // Izquierda
    doc.text(
      "Elaborado por:\nÁrea de Tecnologías de Información",
      6,
      pageHeight - 12,
      { align: "left" }
    );

    // Derecha (alineado a la izquierda pero posicionado a la derecha)
    doc.text(
      `Fecha y hora de creación:\n${formatDateTime()}`,
      pageWidth - 6,
      pageHeight - 12,
      { align: "right" }
    );

    // Centro (numeración)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  doc.save(`reporte_capitanes_${timestamp}.pdf`);
}

export async function generarPDFFamilias(
  familias: GetListaFamiliasResponse[],
  logo: string,
  usuarioNombre: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  await addLogo(doc, logo, 5, 5, 35);

  doc.setFontSize(16);
  doc.text("REPORTE DE FAMILIAS", pageWidth / 2, 22, { align: "center" });

  doc.setFontSize(12);
  doc.text(`Fecha: ${formatDate()}`, pageWidth - 14, 35, { align: "right" });

  autoTable(doc, {
    startY: 45,
    head: [
      ["#", "Local", "Categoria", "Familia", "Integrante", "Año", "Estado"],
    ],
    body: familias.map((item, index) => [
      index + 1,
      item.nombreLocal,
      item.nombreCategoria,
      item.nombreFamilia,
      item.nombreIntegrante,
      item.codigoYear,
      item.swActivo ? "Activo" : "Inactivo",
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [139, 69, 19],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    margin: { left: 5, right: 5 },
  });

  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);

    // Izquierda
    doc.text(
      "Elaborado por:\nÁrea de Tecnologías de Información",
      6,
      pageHeight - 12,
      { align: "left" }
    );

    // Derecha (alineado a la izquierda pero posicionado a la derecha)
    doc.text(
      `Fecha y hora de creación:\n${formatDateTime()}`,
      pageWidth - 6,
      pageHeight - 12,
      { align: "right" }
    );

    // Centro (numeración)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  doc.save(`reporte_familias_${timestamp}.pdf`);
}

export async function generarPDFCoordinador(
  coordinadores: GetListarCoordinadorResponse[],
  logo: string,
  usuarioNombre: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  await addLogo(doc, logo, 5, 5, 35);

  doc.setFontSize(16);
  doc.text("REPORTE DE COORDINADORES", pageWidth / 2, 22, { align: "center" });

  doc.setFontSize(12);
  doc.text(`Fecha: ${formatDate()}`, pageWidth - 14, 35, { align: "right" });

  autoTable(doc, {
    startY: 45,
    head: [["#", "Local", "Grado", "Categoria", "Familia", "Coordinador"]],
    body: coordinadores.map((item, index) => [
      index + 1,
      item.nombreLocal,
      item.nombreGrado,
      item.nombreCategoria,
      item.nombreEquipo,
      item.nombreIntegrante,
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [139, 69, 19],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    margin: { left: 5, right: 5 },
  });

  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);

    // Izquierda
    doc.text(
      "Elaborado por:\nÁrea de Tecnologías de Información",
      6,
      pageHeight - 12,
      { align: "left" }
    );

    // Derecha (alineado a la izquierda pero posicionado a la derecha)
    doc.text(
      `Fecha y hora de creación:\n${formatDateTime()}`,
      pageWidth - 6,
      pageHeight - 12,
      { align: "right" }
    );

    // Centro (numeración)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  doc.save(`reporte_coordinadores_${timestamp}.pdf`);
}

export async function generarPDFPuntajeXPosicion(
  puntaje: GetListarPuntajeXPosicionesResponse[],
  logo: string,
  usuarioNombre: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  await addLogo(doc, logo, 5, 5, 35);

  doc.setFontSize(16);
  doc.text("REPORTE DE PUNTAJE POR POSICION", pageWidth / 2, 22, {
    align: "center",
  });

  doc.setFontSize(12);
  doc.text(`Fecha: ${formatDate()}`, pageWidth - 14, 35, { align: "right" });

  autoTable(doc, {
    startY: 45,
    head: [
      ["#", "Local", "Categoria", "Orden", "Puntaje", "Puntaje Formativo"],
    ],
    body: puntaje.map((item, index) => [
      index + 1,
      item.nombreLocal,
      item.nombreCategoria,
      item.orden,
      item.puntaje,
      item.puntajeFormativo,
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [139, 69, 19],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    margin: { left: 5, right: 5 },
  });

  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);

    // Izquierda
    doc.text(
      "Elaborado por:\nÁrea de Tecnologías de Información",
      6,
      pageHeight - 12,
      { align: "left" }
    );

    // Derecha (alineado a la izquierda pero posicionado a la derecha)
    doc.text(
      `Fecha y hora de creación:\n${formatDateTime()}`,
      pageWidth - 6,
      pageHeight - 12,
      { align: "right" }
    );

    // Centro (numeración)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  doc.save(`reporte_puntaje_posicion_${timestamp}.pdf`);
}

export async function generarPDFPuntajeXMerito(
  puntaje: GetListarPuntajeXMeritoResponse[],
  logo: string,
  usuarioNombre: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  await addLogo(doc, logo, 5, 5, 35);

  doc.setFontSize(16);
  doc.text("REPORTE DE PUNTAJE POR MERITO", pageWidth / 2, 22, {
    align: "center",
  });

  doc.setFontSize(12);
  doc.text(`Fecha: ${formatDate()}`, pageWidth - 14, 35, { align: "right" });

  autoTable(doc, {
    startY: 45,
    head: [
      ["#", "Local", "Categoria", "Puntaje", "Puntaje Formativo", "Defecto"],
    ],
    body: puntaje.map((item, index) => [
      index + 1,
      item.nombreLocal,
      item.nombreCategoria,
      item.puntaje,
      item.puntajeFormativo,
      item.swDefecto ? "Activo" : "Inactivo",
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [139, 69, 19],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    margin: { left: 5, right: 5 },
  });

  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);

    // Izquierda
    doc.text(
      "Elaborado por:\nÁrea de Tecnologías de Información",
      6,
      pageHeight - 12,
      { align: "left" }
    );

    // Derecha (alineado a la izquierda pero posicionado a la derecha)
    doc.text(
      `Fecha y hora de creación:\n${formatDateTime()}`,
      pageWidth - 6,
      pageHeight - 12,
      { align: "right" }
    );

    // Centro (numeración)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  doc.save(`reporte_puntaje_merito_${timestamp}.pdf`);
}

/*
export async function generarPDFConfiguracion(
  coordinadores: GetListaConfigActividadesResponse[],
  logo: string,
  usuarioNombre: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  await addLogo(doc, logo, 5, 5, 35);

  doc.setFontSize(16);
  doc.text("REPORTE DE CONFIGURACION ACTIVIDADES", pageWidth / 2, 22, {
    align: "center",
  });

  doc.setFontSize(12);
  doc.text(`Fecha: ${formatDate()}`, pageWidth - 14, 35, { align: "right" });

  autoTable(doc, {
    startY: 45,
    head: [["#", "Local", "Grado", "Categoria", "Familia", "Coordinador"]],
    body: coordinadores.map((item, index) => [
      index + 1,
      item.nombreLocal,
      item.nombreGrado,
      item.nombreCategoria,
      item.nombreEquipo,
      item.nombreIntegrante,
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [139, 69, 19],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    margin: { left: 5, right: 5 },
  });

  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);

    // Izquierda
    doc.text(
      "Elaborado por:\nÁrea de Tecnologías de Información",
      6,
      pageHeight - 12,
      { align: "left" }
    );

    // Derecha (alineado a la izquierda pero posicionado a la derecha)
    doc.text(
      `Fecha y hora de creación:\n${formatDateTime()}`,
      pageWidth - 6,
      pageHeight - 12,
      { align: "right" }
    );

    // Centro (numeración)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  doc.save(`reporte_coordinadores_${timestamp}.pdf`);
}
*/

function formatDateTime(): string {
  const d = new Date();

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}
