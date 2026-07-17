/**
 * Builds a CSV string from an array of row objects and triggers a
 * browser download — this is what powers "Export Excel" (CSV opens
 * cleanly in Excel/Sheets) since there's no backend to generate .xlsx.
 */
export function exportCSV(filename, rows) {
  if (!rows || rows.length === 0) {
    rows = [{ note: "No data for the selected range" }];
  }
  const headers = Object.keys(rows[0]);
  const escape = (val) => {
    const str = String(val ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ];
  downloadBlob(`${filename}.csv`, lines.join("\n"), "text/csv;charset=utf-8;");
}

/**
 * Downloads any JSON-serializable object as a .json file — used for
 * full data backups in Settings → Backup & Restore.
 */
export function exportJSON(filename, data) {
  downloadBlob(`${filename}.json`, JSON.stringify(data, null, 2), "application/json");
}

function downloadBlob(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * "Export PDF" and "Print" both use the browser's native print dialog
 * against a dedicated printable node (id="print-area"). The dialog's
 * "Save as PDF" destination is the PDF export path — no backend or
 * PDF library needed. Everything outside #print-area is hidden via
 * the @media print rules in index.css.
 */
export function printElement(id) {
  const node = document.getElementById(id);
  if (!node) return;
  document.body.classList.add("printing-active");
  window.setTimeout(() => {
    window.print();
    document.body.classList.remove("printing-active");
  }, 50);
}
