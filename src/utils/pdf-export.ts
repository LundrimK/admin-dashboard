import jsPDF from "jspdf"
import html2canvas from "html2canvas-pro"

/**
 * Captures a DOM element as a rasterized image and assembles it into a
 * multi-page A4 PDF, slicing tall content across page breaks. Runs
 * entirely client-side — no server round trip.
 */
export async function exportElementToPdf(element: HTMLElement, filename: string): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: getComputedStyle(document.body).backgroundColor || "#ffffff",
  })

  const imgData = canvas.toDataURL("image/png")

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  })

  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  const imgWidthMm = pageWidth
  const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width

  let heightLeft = imgHeightMm
  let position = 0

  pdf.addImage(imgData, "PNG", 0, position, imgWidthMm, imgHeightMm)
  heightLeft -= pageHeight

  while (heightLeft > 0) {
    position = heightLeft - imgHeightMm
    pdf.addPage()
    pdf.addImage(imgData, "PNG", 0, position, imgWidthMm, imgHeightMm)
    heightLeft -= pageHeight
  }

  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`)
}
