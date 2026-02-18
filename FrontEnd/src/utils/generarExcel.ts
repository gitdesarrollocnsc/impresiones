import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import type { GetListaFamiliasResponse } from "../models/Familias";

export async function generarExcelFamilias(
  familias: GetListaFamiliasResponse[],
  usuarioNombre: string
) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Listado");

  const fechaActual = new Date();
  const fechaTexto = fechaActual.toLocaleDateString("es-PE");
  const horaTexto = fechaActual.toLocaleTimeString("es-PE");

  // TÍTULO
  sheet.mergeCells("A1:G1");
  sheet.getCell("A1").value = "REPORTE DE FAMILIAS";
  sheet.getCell("A1").font = { bold: true, size: 18 };
  sheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };

  // Autor
  sheet.mergeCells("A2:G2");
  sheet.getCell("A2").value = `Generado por: ${usuarioNombre}`;
  sheet.getCell("A2").alignment = { horizontal: "center", vertical: "middle" };

  // Fecha
  sheet.mergeCells("A3:G3");
  sheet.getCell("A3").value = `Fecha y hora: ${fechaTexto} ${horaTexto}`;
  sheet.getCell("A3").alignment = { horizontal: "center", vertical: "middle" };

  // Espacio
  sheet.addRow([]);

  // ENCABEZADO
  const headerRow = sheet.addRow([
    "#",
    "Local",
    "Categoria",
    "Familia",
    "Integrante",
    "Año",
    "Estado",
  ]);

  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF8B4513" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  // Datos + alineación por columna
  const columnAlign: ("center" | "left" | "right")[] = [
    "center", // #
    "left", // Local
    "left", // Categoria
    "left", // Familia
    "left", // Integrante
    "center", // Año
    "center", // Estado
  ];

  const borderStyle = {
    top: { style: "thin" },
    left: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  };

  familias.forEach((item, index) => {
    const row = sheet.addRow([
      index + 1,
      item.nombreLocal,
      item.nombreCategoria,
      item.nombreFamilia,
      item.nombreIntegrante,
      item.codigoYear,
      item.swActivo ? "Activo" : "Inactivo",
    ]);

    row.eachCell((cell, colIdx) => {
      cell.alignment = {
        horizontal: columnAlign[colIdx - 1],
        vertical: "middle",
        wrapText: true,
      };

      // 👉 AÑADIR BORDES
      cell.border = borderStyle;
    });
  });

  const HEADER_TABLE_ROW = 5;
  // Auto ancho columnas
  sheet.columns.forEach((column, index) => {
    if (!column) return;

    let maxLength = 0;

    column.eachCell({ includeEmpty: false }, (cell) => {
      // IGNORAR título y subtítulos
      if (cell.row < HEADER_TABLE_ROW) return;

      let cellValue = "";

      if (typeof cell.value === "string") {
        cellValue = cell.value;
      } else if (typeof cell.value === "number") {
        cellValue = cell.value.toString();
      } else if (cell.value && typeof cell.value === "object") {
        cellValue = cell.text ?? "";
      }

      maxLength = Math.max(maxLength, cellValue.length);
    });

    // 🎯 Ajustes finos por columna
    let width = maxLength + 2;

    // Columna #
    if (index === 0) width = 4;

    // Columnas pequeñas
    if ([1, 2, 5, 6].includes(index)) {
      width = Math.min(Math.max(width, 10), 18);
    }

    // Familia
    if (index === 3) {
      width = Math.min(Math.max(width, 14), 19);
    }

    // Integrante (la más larga)
    if (index === 4) {
      width = Math.min(Math.max(width, 25), 140);
    }

    column.width = width;
  });

  // Guardar
  const buffer = await workbook.xlsx.writeBuffer();
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  saveAs(new Blob([buffer]), `reporte_familias_${timestamp}.xlsx`);
}
