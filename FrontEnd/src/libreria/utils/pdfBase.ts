import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export { jsPDF, autoTable };

export async function addLogo(
  doc: jsPDF,
  logo: string,
  x: number,
  y: number,
  width: number
) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.src = logo;

    img.onload = () => {
      const ratio = img.height / img.width;
      const height = width * ratio;
      doc.addImage(img, "PNG", x, y, width, height);
      resolve();
    };
  });
}

export function formatDate(date = new Date()) {
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
