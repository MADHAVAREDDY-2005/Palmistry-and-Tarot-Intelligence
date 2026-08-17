"use client";
import { useState } from "react";
import { reportsApi } from "@/lib/api";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";

export default function ExportButton({ format }) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const data = await reportsApi.exportPortfolio();
      
      if (format === "pdf") {
        generatePDF(data);
      } else if (format === "excel") {
        generateExcel(data);
      }
    } catch (err) {
      console.error(`Failed to export ${format}:`, err);
      alert(`Export failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = (exportData) => {
    const doc = new jsPDF();
    const { user_name, generated_at, data } = exportData;
    
    // Title
    doc.setFontSize(22);
    doc.text("Spiritual Portfolio Report", 14, 20);
    
    doc.setFontSize(12);
    doc.text(`Generated for: ${user_name}`, 14, 30);
    doc.text(`Date: ${new Date(generated_at).toLocaleString()}`, 14, 36);

    let currentY = 50;

    // Tarot Section
    if (data.tarot_history && data.tarot_history.length > 0) {
      doc.setFontSize(16);
      doc.text("Tarot Readings History", 14, currentY);
      
      const tarotBody = data.tarot_history.map(t => [
        new Date(t.date).toLocaleDateString(),
        t.spread,
        t.question,
        t.insight.substring(0, 100) + "..."
      ]);

      doc.autoTable({
        startY: currentY + 5,
        head: [['Date', 'Spread', 'Question', 'Insight']],
        body: tarotBody,
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [79, 70, 229] } // Indigo-600
      });
      currentY = doc.lastAutoTable.finalY + 15;
    }

    // Palmistry Section
    if (data.palm_history && data.palm_history.length > 0) {
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }
      doc.setFontSize(16);
      doc.text("Palmistry Analysis History", 14, currentY);
      
      const palmBody = data.palm_history.map(p => [
        new Date(p.date).toLocaleDateString(),
        p.primary_shape,
        p.insight.substring(0, 100) + "..."
      ]);

      doc.autoTable({
        startY: currentY + 5,
        head: [['Date', 'Primary Shape', 'Insight']],
        body: palmBody,
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [16, 185, 129] } // Emerald-500
      });
    }

    doc.save(`${user_name.replace(/\s+/g, '_')}_Spiritual_Portfolio.pdf`);
  };

  const generateExcel = (exportData) => {
    const { user_name, data } = exportData;
    const wb = XLSX.utils.book_new();
    
    // Tarot Sheet
    if (data.tarot_history && data.tarot_history.length > 0) {
      const tarotWS = XLSX.utils.json_to_sheet(data.tarot_history.map(t => ({
        Date: new Date(t.date).toLocaleString(),
        Spread: t.spread,
        Question: t.question,
        Insight: t.insight
      })));
      XLSX.utils.book_append_sheet(wb, tarotWS, "Tarot Readings");
    }
    
    // Palmistry Sheet
    if (data.palm_history && data.palm_history.length > 0) {
      const palmWS = XLSX.utils.json_to_sheet(data.palm_history.map(p => ({
        Date: new Date(p.date).toLocaleString(),
        "Primary Shape": p.primary_shape,
        Insight: p.insight
      })));
      XLSX.utils.book_append_sheet(wb, palmWS, "Palm Readings");
    }

    if (wb.SheetNames.length === 0) {
      // Empty fallback
      const emptyWS = XLSX.utils.json_to_sheet([{ Message: "No readings found." }]);
      XLSX.utils.book_append_sheet(wb, emptyWS, "Empty");
    }

    XLSX.writeFile(wb, `${user_name.replace(/\s+/g, '_')}_Spiritual_Portfolio.xlsx`);
  };

  return (
    <button
      onClick={handleExport}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
        format === "pdf"
          ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
          : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
      } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {loading ? (
        <span className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin border-current"></span>
      ) : (
        <span>{format === "pdf" ? "📄" : "📊"}</span>
      )}
      Export {format === "pdf" ? "PDF" : "Excel"}
    </button>
  );
}
