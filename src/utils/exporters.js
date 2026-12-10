import DOMPurify from 'dompurify';
import { marked } from 'marked';
export function markdownToSafeHtml(text) {
  return DOMPurify.sanitize(marked.parse(text || ''));
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Export: Word (.doc). The HTML is wrapped so Word opens it.
export function exportWord(html, name) {
  const doc =
    "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
    "xmlns:w='urn:schemas-microsoft-com:office:word' " +
    "xmlns='http://www.w3.org/TR/REC-html40'>" +
    "<head><meta charset='utf-8'><title>" + name + '</title></head>' +
    '<body style="font-family: Calibri, Arial, sans-serif;">' + html + '</body></html>';
  // '\ufeff' is the invisible byte-order mark that tells Word the file is UTF-8.
  const blob = new Blob(['\ufeff', doc], { type: 'application/msword' });
  downloadBlob(blob, name + '.doc');
}

// Export: PDF through html2pdf.js. The library is large, so it is only
// downloaded the first time someone actually clicks Export.
export async function exportPdf(html, name) {
  const { default: html2pdf } = await import('html2pdf.js');

  const holder = document.createElement('div');
  // No special positioning: html2pdf makes its own off-screen copy of this element.
  holder.style.cssText =
    'width:700px;padding:0;background:#fff;color:#000;' +
    'font-family:Arial,sans-serif;font-size:14px;line-height:1.5;';
  holder.innerHTML = html;
  try {
    await html2pdf()
      .set({
        margin: 15,
        filename: name + '.pdf',
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(holder)
      .save();
  } finally {
    holder.remove();
  }
}
