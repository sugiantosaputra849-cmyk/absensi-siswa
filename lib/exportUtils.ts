import * as XLSX from 'xlsx';

/**
 * Generic HTML table/container to Word (.doc) Exporter
 * Creates a valid MS-Word compliant HTML document with styling
 */
export const exportToWord = (
  filename: string,
  title: string,
  containerId: string,
  subtitle: string = 'MTs Al Muhajirin Waihatu'
) => {
  if (typeof window === 'undefined') return;

  const element = document.getElementById(containerId);
  if (!element) {
    alert('Konten tidak ditemukan untuk diexport ke Word.');
    return;
  }

  // Clone element to remove unwanted buttons or action columns before exporting
  const cloned = element.cloneNode(true) as HTMLElement;
  cloned.querySelectorAll('.no-print, button, input, select').forEach((node) => node.remove());

  const contentHtml = cloned.innerHTML;

  const wordDocument = `
    <html xmlns:o='urn:schemas-microsoft-microsoft-com:office:office'
          xmlns:w='urn:schemas-microsoft-microsoft-com:office:word'
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${title}</title>
      <style>
        body { font-family: 'Arial', 'Calibri', sans-serif; font-size: 11pt; color: #0f172a; margin: 20px; }
        .header-title { text-align: center; font-size: 16pt; font-weight: bold; color: #065f46; text-transform: uppercase; margin-bottom: 2px; }
        .header-subtitle { text-align: center; font-size: 12pt; font-weight: bold; color: #0f766e; margin-top: 0; margin-bottom: 4px; }
        .header-date { text-align: center; font-size: 9pt; color: #64748b; margin-bottom: 15px; }
        hr { border: 0; border-top: 2px solid #047857; margin-bottom: 20px; }
        table { border-collapse: collapse; width: 100%; margin-top: 10px; font-size: 10pt; }
        th { background-color: #047857; color: #ffffff; font-weight: bold; border: 1px solid #065f46; padding: 8px 10px; text-align: left; }
        td { border: 1px solid #cbd5e1; padding: 6px 10px; vertical-align: top; }
        tr:nth-child(even) { background-color: #f8fafc; }
        .badge { font-weight: bold; padding: 2px 6px; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="header-title">${title}</div>
      <div class="header-subtitle">${subtitle}</div>
      <div class="header-date">Dicetak / Diexport pada: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      <hr/>
      ${contentHtml}
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', wordDocument], {
    type: 'application/msword;charset=utf-8',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.doc') ? filename : `${filename}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Universal Trigger Print
 */
export const triggerPrint = () => {
  if (typeof window !== 'undefined') {
    window.print();
  }
};
