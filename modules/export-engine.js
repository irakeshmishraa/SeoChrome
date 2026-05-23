/**
 * SEO Dominator Pro - Export Engine
 * Handles PDF, CSV, Excel, and JSON export
 */
'use strict';

const ExportEngine = {
  /**
   * Export data in the specified format
   */
  async export(data, format, filename) {
    switch (format) {
      case 'csv':
        return this.exportCSV(data, filename);
      case 'json':
        return this.exportJSON(data, filename);
      case 'xlsx':
        return this.exportExcel(data, filename);
      case 'pdf':
        return this.exportPDF(data, filename);
      default:
        return this.exportJSON(data, filename);
    }
  },

  /**
   * Export as CSV
   */
  exportCSV(data, filename = 'seo-report.csv') {
    let csv = '';

    if (Array.isArray(data)) {
      if (data.length === 0) return this.download('', filename, 'text/csv');

      // Headers
      const headers = Object.keys(data[0]);
      csv += headers.join(',') + '\n';

      // Rows
      data.forEach(row => {
        csv += headers.map(h => {
          const val = row[h];
          const str = typeof val === 'object' ? JSON.stringify(val) : String(val || '');
          return `"${str.replace(/"/g, '""')}"`;
        }).join(',') + '\n';
      });
    } else if (typeof data === 'object') {
      // Key-value pairs
      csv += 'Metric,Value\n';
      Object.entries(data).forEach(([key, value]) => {
        const str = typeof value === 'object' ? JSON.stringify(value) : String(value || '');
        csv += `"${key}","${str.replace(/"/g, '""')}"\n`;
      });
    }

    return this.download(csv, filename, 'text/csv');
  },

  /**
   * Export as JSON
   */
  exportJSON(data, filename = 'seo-report.json') {
    const json = JSON.stringify(data, null, 2);
    return this.download(json, filename, 'application/json');
  },

  /**
   * Export as Excel-compatible XML (simplified XLSX alternative)
   */
  exportExcel(data, filename = 'seo-report.xlsx') {
    // Generate Excel XML format (works without external libraries)
    let xml = '<?xml version="1.0"?>\n';
    xml += '<?mso-application progid="Excel.Sheet"?>\n';
    xml += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\n';
    xml += ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n';
    xml += '<Worksheet ss:Name="SEO Report">\n<Table>\n';

    if (Array.isArray(data) && data.length > 0) {
      // Header row
      const headers = Object.keys(data[0]);
      xml += '<Row>\n';
      headers.forEach(h => {
        xml += `  <Cell><Data ss:Type="String">${this.escapeXml(h)}</Data></Cell>\n`;
      });
      xml += '</Row>\n';

      // Data rows
      data.forEach(row => {
        xml += '<Row>\n';
        headers.forEach(h => {
          const val = row[h];
          const type = typeof val === 'number' ? 'Number' : 'String';
          xml += `  <Cell><Data ss:Type="${type}">${this.escapeXml(String(val || ''))}</Data></Cell>\n`;
        });
        xml += '</Row>\n';
      });
    } else if (typeof data === 'object') {
      xml += '<Row><Cell><Data ss:Type="String">Metric</Data></Cell><Cell><Data ss:Type="String">Value</Data></Cell></Row>\n';
      Object.entries(data).forEach(([key, value]) => {
        const str = typeof value === 'object' ? JSON.stringify(value) : String(value || '');
        xml += `<Row><Cell><Data ss:Type="String">${this.escapeXml(key)}</Data></Cell><Cell><Data ss:Type="String">${this.escapeXml(str)}</Data></Cell></Row>\n`;
      });
    }

    xml += '</Table>\n</Worksheet>\n</Workbook>';

    // Use .xls extension for XML spreadsheet compatibility
    const actualFilename = filename.replace('.xlsx', '.xls');
    return this.download(xml, actualFilename, 'application/vnd.ms-excel');
  },

  /**
   * Export as PDF (HTML-based printable report)
   */
  exportPDF(data, filename = 'seo-report.pdf') {
    // Generate a printable HTML report that can be saved as PDF
    let html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>SEO Report</title>
<style>
  body { font-family: -apple-system, sans-serif; padding: 40px; color: #333; max-width: 800px; margin: 0 auto; }
  h1 { color: #667eea; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
  h2 { color: #444; margin-top: 30px; }
  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
  th, td { padding: 8px 12px; border: 1px solid #ddd; text-align: left; font-size: 13px; }
  th { background: #f5f5f5; font-weight: 600; }
  .metric { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
  .badge-good { background: #e8f5e9; color: #2e7d32; }
  .badge-warn { background: #fff3e0; color: #e65100; }
  .badge-bad { background: #ffebee; color: #c62828; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 11px; color: #888; }
  @media print { body { padding: 20px; } }
</style>
</head><body>
<h1>SEO Dominator Pro Report</h1>
<p>Generated: ${new Date().toLocaleString()}</p>`;

    if (data.domain) html += `<p><strong>Domain:</strong> ${data.domain}</p>`;
    if (data.score !== undefined) html += `<p><strong>SEO Score:</strong> <span class="badge ${data.score >= 80 ? 'badge-good' : data.score >= 50 ? 'badge-warn' : 'badge-bad'}">${data.score}/100</span></p>`;

    // Render data sections
    if (typeof data === 'object' && !Array.isArray(data)) {
      Object.entries(data).forEach(([section, value]) => {
        if (typeof value === 'object' && value !== null) {
          html += `<h2>${this.formatSectionName(section)}</h2>`;
          if (Array.isArray(value)) {
            html += '<table><thead><tr>';
            if (value.length > 0) {
              Object.keys(value[0]).forEach(k => { html += `<th>${k}</th>`; });
              html += '</tr></thead><tbody>';
              value.forEach(row => {
                html += '<tr>';
                Object.values(row).forEach(v => { html += `<td>${v}</td>`; });
                html += '</tr>';
              });
              html += '</tbody></table>';
            }
          } else {
            Object.entries(value).forEach(([k, v]) => {
              html += `<div class="metric"><span>${k}</span><span><strong>${v}</strong></span></div>`;
            });
          }
        }
      });
    }

    html += `<div class="footer">Report by SEO Dominator Pro | seodominatorpro.com</div></body></html>`;

    // Open in new tab for printing/saving as PDF
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    return { success: true, message: 'Report opened in new tab. Use Ctrl+P to save as PDF.' };
  },

  /**
   * Download helper
   */
  download(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);

    if (typeof chrome !== 'undefined' && chrome.downloads) {
      chrome.downloads.download({ url, filename, saveAs: true });
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
    }

    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return { success: true, filename };
  },

  /**
   * Escape XML special characters
   */
  escapeXml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },

  /**
   * Format section name for display
   */
  formatSectionName(name) {
    return name.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).trim();
  }
};

if (typeof module !== 'undefined') module.exports = ExportEngine;
