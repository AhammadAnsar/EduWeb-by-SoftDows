/**
 * Client-Side Multi-Page A4 PDF Sheet Exporter
 *
 * Uses SVG foreignObject rasterization at high DPI + jsPDF so complex Bengali
 * OpenType conjuncts (Noto Serif Bengali) render identically in downloaded PDFs
 * and live A4 sheet previews—100% locally in the browser with zero server calls.
 */

import { jsPDF } from 'jspdf';

export interface SheetPdfExportResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  sizeBytes: number;
}

/**
 * Renders an array of A4 DOM elements (794 x 1123 logical px) into a crisp
 * multi-page A4 PDF (210mm x 297mm) preserving exact Bengali typography.
 */
export async function exportDomSheetsToA4Pdf(
  sheetElements: HTMLElement[],
  filename: string,
  onProgress?: (current: number, total: number, stageLabel: string) => void
): Promise<SheetPdfExportResult> {
  if (!sheetElements.length) {
    throw new Error('প্রিন্ট বা পিডিএফ তৈরির জন্য কোনো পৃষ্ঠা পাওয়া যায়নি।');
  }

  const total = sheetElements.length;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // Collect active document stylesheets so Tailwind/font rules apply inside foreignObject
  let inlineStyles = '';
  try {
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        const rules = sheet.cssRules;
        if (!rules) continue;
        for (const rule of Array.from(rules)) {
          inlineStyles += `${rule.cssText}\n`;
        }
      } catch {
        // Ignore cross-origin Google Fonts stylesheet CORS restriction; font-family still resolves from browser cache
      }
    }
  } catch {
    // ignore
  }

  const logicalW = 794;
  const logicalH = 1123;
  const scale = 2; // Crisp 192 DPI print quality

  for (let i = 0; i < total; i++) {
    onProgress?.(i + 1, total, `পৃষ্ঠা ${i + 1} / ${total} রেন্ডার হচ্ছে...`);
    const el = sheetElements[i];
    const imgDataUrl = await rasterizeElementToJpeg(el, logicalW, logicalH, scale, inlineStyles);

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(imgDataUrl, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }

  const blob = pdf.output('blob');
  return {
    blob,
    filename,
    pageCount: total,
    sizeBytes: blob.size,
  };
}

function rasterizeElementToJpeg(
  el: HTMLElement,
  width: number,
  height: number,
  scale: number,
  cssText: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.style.display = 'block';
      clone.style.margin = '0';
      clone.style.width = `${width}px`;
      clone.style.height = `${height}px`;
      clone.style.backgroundColor = '#ffffff';
      clone.style.boxSizing = 'border-box';
      clone.style.fontFamily = `'Noto Serif Bengali', Georgia, serif`;

      // SVG foreignObject cannot safely load external http(s) URLs without tainting the canvas;
      // keep data: URLs (passport photos, drawn signatures, embedded logos) and remove remote ones cleanly.
      const imgs = Array.from(clone.querySelectorAll('img'));
      for (const imgEl of imgs) {
        const src = imgEl.getAttribute('src') || '';
        if (src && !src.startsWith('data:')) {
          imgEl.remove();
        }
      }

      const safeCss = cssText.replace(/\]\]>/g, '] ]>');
      const serialized = new XMLSerializer().serializeToString(clone);
      const svgMarkup = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
          <foreignObject width="100%" height="100%">
            <div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;background:#ffffff;font-family:'Noto Serif Bengali',Georgia,serif;">
              <style><![CDATA[
                * { box-sizing: border-box; }
                body, div { margin: 0; font-family: 'Noto Serif Bengali', Georgia, serif; }
                ${safeCss}
              ]]></style>
              ${serialized}
            </div>
          </foreignObject>
        </svg>
      `;

      const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width * scale;
          canvas.height = height * scale;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            reject(new Error('Canvas context unavailable'));
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.scale(scale, scale);
          ctx.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL('image/jpeg', 0.92));
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('পৃষ্ঠা রেন্ডার করা যায়নি। প্রিন্ট বাটন ব্যবহার করে Save as PDF করতে পারেন।'));
      };

      img.src = url;
    } catch (err) {
      reject(err);
    }
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): string {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return url;
}
