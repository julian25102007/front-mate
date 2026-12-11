import { jsPDF } from 'jspdf'

// Genera un PDF horizontal (A4) con el mapa o la vista 3D como imagen (RF-07.10)
export function exportImagePdf(dataUrl, { title, subtitle, filename }) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const pageW = pdf.internal.pageSize.getWidth()
  const pageH = pdf.internal.pageSize.getHeight()
  const margin = 12

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(14)
  pdf.text(title, margin, margin + 4)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  if (subtitle) pdf.text(subtitle, margin, margin + 10)

  const top = margin + 16
  const maxW = pageW - margin * 2
  const maxH = pageH - top - margin
  const img = new Image()
  img.onload = () => {
    const ratio = Math.min(maxW / img.width, maxH / img.height)
    const w = img.width * ratio
    const h = img.height * ratio
    pdf.addImage(dataUrl, 'PNG', (pageW - w) / 2, top, w, h)
    pdf.save(filename)
  }
  img.src = dataUrl
}
