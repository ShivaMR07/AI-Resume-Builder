import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * High-quality Visual PDF Exporter (A4)
 */
export async function exportVisualPdf(element, filename = 'Resume') {
  if (!element) {
    throw new Error('Preview element not ready. Please try again.');
  }

  // Remove any inline editable borders/outlines before capturing canvas
  const prevOverflow = element.style.overflow;
  element.style.overflow = 'visible';

  try {
    const canvas = await html2canvas(element, {
      scale: 2.5, // Crisp 300DPI-like render quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pdfHeight;

    while (heightLeft > 2) {
      position -= pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;
    }

    const cleanName = (filename || 'Resume')
      .trim()
      .replace(/[<>:"/\\|?*]/g, '')
      .replace(/\s+/g, '_');
    pdf.save(`${cleanName || 'Resume'}_Visual.pdf`);
    return true;
  } finally {
    element.style.overflow = prevOverflow;
  }
}

/**
 * Microsoft Word .docx Exporter
 */
export async function exportDocx(resumeId, resumeName = 'resume', token, apiBase) {
  if (!resumeId) throw new Error('Resume must be saved before exporting to Word DOCX.');

  const response = await fetch(`${apiBase}/resumes/${resumeId}/export-docx`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to generate Word DOCX export.');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const cleanName = (resumeName || 'resume')
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_');
  link.download = `${cleanName}_Resume.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  return true;
}

/**
 * Plain Text (ATS) Exporter
 */
export async function exportAtsText(resumeId, resumeName = 'resume', token, apiBase) {
  const response = await fetch(`${apiBase}/resumes/${resumeId}/export-text`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('Failed to generate text export.');
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const cleanName = (resumeName || 'resume').replace(/\s+/g, '_');
  link.download = `${cleanName}_ATS.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
  return true;
}

/**
 * JSON Full Backup Exporter
 */
export function exportJsonBackup(draft) {
  if (!draft) return;
  const data = JSON.stringify(draft, null, 2);
  const cleanName = (draft.name || 'resume').replace(/\s+/g, '_');
  downloadBlob(data, `${cleanName}_Backup.json`, 'application/json');
}

/**
 * Triggers Browser Print Dialog
 */
export function triggerPrintResume() {
  window.print();
}

export function downloadBlob(content, filename, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
