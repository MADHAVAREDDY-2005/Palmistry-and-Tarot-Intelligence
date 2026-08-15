// import { useEffect, useState } from "react";
// import DashboardLayout from "../layouts/DashboardLayout";
// import api from "../services/api";
// import "./History.css";

// function History() {
//   const user = JSON.parse(localStorage.getItem("user")) || {};

//   const [palmReadings, setPalmReadings] = useState([]);
//   const [tarotReadings, setTarotReadings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [expandedId, setExpandedId] = useState(null);
//   const [expandedType, setExpandedType] = useState(null);
//   const [expandedDetail, setExpandedDetail] = useState(null);
//   const [detailLoading, setDetailLoading] = useState(false);

//   useEffect(() => {
//     if (!user.email) return;

//     const loadHistory = async () => {
//       setLoading(true);
//       setError("");
//       try {
//         const [palmRes, tarotRes] = await Promise.all([
//           api.get(`/palm/history/${encodeURIComponent(user.email)}`),
//           api.get(`/tarot/history/${encodeURIComponent(user.email)}`),
//         ]);
//         setPalmReadings(palmRes.data || []);
//         setTarotReadings(tarotRes.data || []);
//       } catch (err) {
//         setError(err.response?.data?.detail || "Could not load your reading history.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadHistory();
//   }, [user.email]);

//   const toggleExpand = async (type, id) => {
//     if (expandedId === id && expandedType === type) {
//       setExpandedId(null);
//       setExpandedType(null);
//       setExpandedDetail(null);
//       return;
//     }

//     setExpandedId(id);
//     setExpandedType(type);
//     setExpandedDetail(null);
//     setDetailLoading(true);

//     try {
//       const endpoint = type === "palm" ? `/palm/reading/${id}` : `/tarot/reading/${id}`;
//       const response = await api.get(endpoint);
//       setExpandedDetail(response.data);
//     } catch (err) {
//       setExpandedDetail({ error: err.response?.data?.detail || "Could not load this reading." });
//     } finally {
//       setDetailLoading(false);
//     }
//   };

  
  
//   const downloadPdf = async (e, type, id) => {
//     e.stopPropagation(); // don't trigger the row's expand/collapse
//     try {
//       const response = await api.get(`/reports/${type}/${id}/pdf`, {
//         responseType: "blob",
//       });
//       const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
//       const link = document.createElement("a");
//       link.href = url;
//       link.setAttribute("download", `${type}_reading_${id}.pdf`);
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       window.URL.revokeObjectURL(url);
//     } catch (err) {
//       alert("Could not download the PDF. Please try again.");
//     }
//   };

//   const formatDate = (isoString) => {
//     if (!isoString) return "";
//     return new Date(isoString).toLocaleDateString(undefined, {
//       year: "numeric",
//       month: "short",
//       day: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     });
//   };

//   return (
//     <DashboardLayout title="Reading History">
//       {loading && (
//         <div className="card">
//           <p>Loading your reading history...</p>
//         </div>
//       )}

//       {error && (
//         <div className="card">
//           <p className="history-error">{error}</p>
//         </div>
//       )}

//       {!loading && !error && (
//         <>
//           <div className="card">
//             <button
//               className="history-download-btn"
//               onClick={async () => {
//                 try {
//                   const response = await api.get("/reports/history/excel", { responseType: "blob" });
//                   const url = window.URL.createObjectURL(new Blob([response.data]));
//                   const link = document.createElement("a");
//                   link.href = url;
//                   link.setAttribute("download", "reading_history.xlsx");
//                   document.body.appendChild(link);
//                   link.click();
//                   link.remove();
//                   window.URL.revokeObjectURL(url);
//                 } catch (err) {
//                   alert("Could not download your history. Please try again.");
//                 }
//               }}
//             >
//               ⬇ Download Full History (Excel)
//             </button>
//           </div>

//           <div className="card history-section">
//             <h2>🖐 Palm Readings</h2>

//             {palmReadings.length === 0 && (
//               <p className="history-empty">No palm readings yet.</p>
//             )}

//             {palmReadings.map((reading) => (
//               <div key={reading.id} className="history-item">
//                 <div
//                   className="history-item-row"
//                   onClick={() => toggleExpand("palm", reading.id)}
//                 >
//                   <div>
//                     <span className="history-item-title">{reading.palm_shape || "Palm Reading"}</span>
//                     <span className="history-item-date">{formatDate(reading.created_at)}</span>
//                   </div>
//                   <span className="history-item-confidence">
//                     {Math.round((reading.confidence || 0) * 100)}%
//                   </span>
//                   <button
//                     className="history-download-btn"
//                     onClick={(e) => downloadPdf(e, "palm", reading.id)}
//                   >
//                     ⬇ PDF
//                   </button>
//                 </div>

//                 {expandedType === "palm" && expandedId === reading.id && (
//                   <div className="history-item-detail">
//                     {detailLoading && <p>Loading full reading...</p>}
//                     {!detailLoading && expandedDetail?.error && (
//                       <p className="history-error">{expandedDetail.error}</p>
//                     )}
//                     {!detailLoading && expandedDetail && !expandedDetail.error && (
//                       <>
//                         <p>{expandedDetail.summary}</p>
//                         <ul className="history-line-list">
//                           <li><strong>Life Line:</strong> {expandedDetail.life_line}</li>
//                           <li><strong>Head Line:</strong> {expandedDetail.head_line}</li>
//                           <li><strong>Heart Line:</strong> {expandedDetail.heart_line}</li>
//                           <li><strong>Fate Line:</strong> {expandedDetail.fate_line}</li>
//                           <li><strong>Sun Line:</strong> {expandedDetail.sun_line}</li>
//                         </ul>
//                       </>
//                     )}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>

//           <div className="card history-section">
//             <h2>🃏 Tarot Readings</h2>

//             {tarotReadings.length === 0 && (
//               <p className="history-empty">No tarot readings yet.</p>
//             )}

//             {tarotReadings.map((reading) => (
//               <div key={reading.id} className="history-item">
//                 <div
//                   className="history-item-row"
//                   onClick={() => toggleExpand("tarot", reading.id)}
//                 >
//                   <div>
//                     <span className="history-item-title">{reading.spread_name}</span>
//                     <span className="history-item-date">{formatDate(reading.created_at)}</span>
//                   </div>
//                   <span className="history-item-confidence">
//                     {Math.round((reading.confidence || 0) * 100)}%
//                   </span>
//                   <button
//                     className="history-download-btn"
//                     onClick={(e) => downloadPdf(e, "tarot", reading.id)}
//                   >
//                     ⬇ PDF
//                   </button>
//                 </div>

//                 {expandedType === "tarot" && expandedId === reading.id && (
//                   <div className="history-item-detail">
//                     {detailLoading && <p>Loading full reading...</p>}
//                     {!detailLoading && expandedDetail?.error && (
//                       <p className="history-error">{expandedDetail.error}</p>
//                     )}
//                     {!detailLoading && expandedDetail && !expandedDetail.error && (
//                       <>
//                         <p>{expandedDetail.summary}</p>
//                         <ul className="history-line-list">
//                           {expandedDetail.cards?.map((c, i) => (
//                             <li key={i}>
//                               <strong>{c.position_label}:</strong> {c.card_name}
//                               {c.reversed ? " (reversed)" : ""}
//                             </li>
//                           ))}
//                         </ul>
//                       </>
//                     )}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </>
//       )}
//     </DashboardLayout>
//   );
// }

// export default History;




import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import "./History.css";
import { useToast } from "../components/ToastContext";

function History() {
  const showToast = useToast();
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const [palmReadings, setPalmReadings] = useState([]);
  const [tarotReadings, setTarotReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [expandedType, setExpandedType] = useState(null);
  const [expandedDetail, setExpandedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (!user.email) return;

    const loadHistory = async () => {
      setLoading(true);
      setError("");
      try {
        const [palmRes, tarotRes] = await Promise.all([
          api.get(`/palm/history/${encodeURIComponent(user.email)}`),
          api.get(`/tarot/history/${encodeURIComponent(user.email)}`),
        ]);
        setPalmReadings(palmRes.data || []);
        setTarotReadings(tarotRes.data || []);
      } catch (err) {
        setError(err.response?.data?.detail || "Could not load your reading history.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [user.email]);

  const toggleExpand = async (type, id) => {
    if (expandedId === id && expandedType === type) {
      setExpandedId(null);
      setExpandedType(null);
      setExpandedDetail(null);
      return;
    }

    setExpandedId(id);
    setExpandedType(type);
    setExpandedDetail(null);
    setDetailLoading(true);

    try {
      const endpoint = type === "palm" ? `/palm/reading/${id}` : `/tarot/reading/${id}`;
      const response = await api.get(endpoint);
      setExpandedDetail(response.data);
    } catch (err) {
      setExpandedDetail({ error: err.response?.data?.detail || "Could not load this reading." });
    } finally {
      setDetailLoading(false);
    }
  };

  
  
  const downloadPdf = async (e, type, id) => {
    e.stopPropagation(); // don't trigger the row's expand/collapse
    try {
      const response = await api.get(`/reports/${type}/${id}/pdf`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${type}_reading_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast("Could not download the PDF. Please try again.", "error");
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout title="Reading History">
      {loading && (
        <div className="card">
          <p>Loading your reading history...</p>
        </div>
      )}

      {error && (
        <div className="card">
          <p className="history-error">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="card">
            <button
              className="history-download-btn"
              onClick={async () => {
                try {
                  const response = await api.get("/reports/history/excel", { responseType: "blob" });
                  const url = window.URL.createObjectURL(new Blob([response.data]));
                  const link = document.createElement("a");
                  link.href = url;
                  link.setAttribute("download", "reading_history.xlsx");
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                  window.URL.revokeObjectURL(url);
                } catch (err) {
                  showToast("Could not download your history. Please try again.", "error");
                }
              }}
            >
              ⬇ Download Full History (Excel)
            </button>
          </div>

          <div className="card history-section">
            <h2>🖐 Palm Readings</h2>

            {palmReadings.length === 0 && (
              <p className="history-empty">No palm readings yet.</p>
            )}

            {palmReadings.map((reading) => (
              <div key={reading.id} className="history-item">
                <div
                  className="history-item-row"
                  onClick={() => toggleExpand("palm", reading.id)}
                >
                  <div>
                    <span className="history-item-title">{reading.palm_shape || "Palm Reading"}</span>
                    <span className="history-item-date">{formatDate(reading.created_at)}</span>
                  </div>
                  <span className="history-item-confidence">
                    {Math.round((reading.confidence || 0) * 100)}%
                  </span>
                  <button
                    className="history-download-btn"
                    onClick={(e) => downloadPdf(e, "palm", reading.id)}
                  >
                    ⬇ PDF
                  </button>
                </div>

                {expandedType === "palm" && expandedId === reading.id && (
                  <div className="history-item-detail">
                    {detailLoading && <p>Loading full reading...</p>}
                    {!detailLoading && expandedDetail?.error && (
                      <p className="history-error">{expandedDetail.error}</p>
                    )}
                    {!detailLoading && expandedDetail && !expandedDetail.error && (
                      <>
                        <p>{expandedDetail.summary}</p>
                        <ul className="history-line-list">
                          <li><strong>Life Line:</strong> {expandedDetail.life_line}</li>
                          <li><strong>Head Line:</strong> {expandedDetail.head_line}</li>
                          <li><strong>Heart Line:</strong> {expandedDetail.heart_line}</li>
                          <li><strong>Fate Line:</strong> {expandedDetail.fate_line}</li>
                          <li><strong>Sun Line:</strong> {expandedDetail.sun_line}</li>
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="card history-section">
            <h2>🃏 Tarot Readings</h2>

            {tarotReadings.length === 0 && (
              <p className="history-empty">No tarot readings yet.</p>
            )}

            {tarotReadings.map((reading) => (
              <div key={reading.id} className="history-item">
                <div
                  className="history-item-row"
                  onClick={() => toggleExpand("tarot", reading.id)}
                >
                  <div>
                    <span className="history-item-title">{reading.spread_name}</span>
                    <span className="history-item-date">{formatDate(reading.created_at)}</span>
                  </div>
                  <span className="history-item-confidence">
                    {Math.round((reading.confidence || 0) * 100)}%
                  </span>
                  <button
                    className="history-download-btn"
                    onClick={(e) => downloadPdf(e, "tarot", reading.id)}
                  >
                    ⬇ PDF
                  </button>
                </div>

                {expandedType === "tarot" && expandedId === reading.id && (
                  <div className="history-item-detail">
                    {detailLoading && <p>Loading full reading...</p>}
                    {!detailLoading && expandedDetail?.error && (
                      <p className="history-error">{expandedDetail.error}</p>
                    )}
                    {!detailLoading && expandedDetail && !expandedDetail.error && (
                      <>
                        <p>{expandedDetail.summary}</p>
                        <ul className="history-line-list">
                          {expandedDetail.cards?.map((c, i) => (
                            <li key={i}>
                              <strong>{c.position_label}:</strong> {c.card_name}
                              {c.reversed ? " (reversed)" : ""}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default History;