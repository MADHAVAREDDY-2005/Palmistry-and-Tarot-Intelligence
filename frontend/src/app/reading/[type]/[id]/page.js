"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function ReadingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { type, id } = params; // type is 'tarot' or 'palmistry'
  
  const [reading, setReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReading = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      
      const apiType = type.toLowerCase() === "palmistry" ? "palm" : "tarot";
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/${apiType}/readings/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (!res.ok) {
          throw new Error("Could not fetch reading details.");
        }
        
        const data = await res.json();
        setReading(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    if (type && id) {
      fetchReading();
    }
  }, [type, id, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
         <span className="text-2xl animate-spin mb-4">✦</span>
         <p className="text-sm text-gray-500">Retrieving ancient wisdom...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
         <p className="text-red-500 mb-4">{error}</p>
         <Link href="/profile" className="btn-secondary">&larr; Back to Profile</Link>
      </div>
    );
  }

  if (!reading) return null;

  const isTarot = type.toLowerCase() === "tarot";
  const dateObj = new Date(reading.created_at.endsWith('Z') ? reading.created_at : reading.created_at + 'Z');

  return (
    <div className="min-h-screen bg-white pb-20">
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-gray-100">
        <Link href="/profile" className="flex items-center gap-2.5 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">
          &larr; Back to Profile
        </Link>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <span className="text-[#C4956A] font-bold tracking-widest uppercase text-xs">
            {isTarot ? "Tarot Reading" : "Palmistry Analysis"}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 mt-2 mb-2">Reading Details</h1>
          <p className="text-gray-500 text-sm">
            Recorded on {dateObj.toLocaleDateString()} at {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* AI Synthesis (Shared) */}
        {(reading.report || reading.insights) && (
          <div className="bg-gradient-to-br from-[#FDF6EE] to-white p-6 md:p-8 rounded-2xl border border-[#E8D5B7] shadow-sm mb-10">
            <h3 className="text-xl font-bold text-[#C4956A] mb-4 flex items-center gap-2">
              <span>✨</span> AI Synthesis
            </h3>
            {reading.report && (
              <p className="text-gray-700 leading-relaxed italic mb-8 border-l-4 border-[#C4956A]/30 pl-4 py-2">
                "{reading.report}"
              </p>
            )}
            
            {reading.insights && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(reading.insights).map(([category, insight]) => (
                  <div key={category} className="bg-white p-5 rounded-xl border border-gray-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
                    <h4 className="text-sm font-bold text-gray-900 mb-2 capitalize">{category.replace('_', ' ')}</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">{insight}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tarot Specific Section */}
        {isTarot && reading.cards && (
          <div>
             <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 mb-6">Cards Drawn</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {reading.cards.map((card, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-xl p-5 border border-gray-100 flex flex-col items-center text-center">
                    <div className="w-full aspect-[2/3] relative rounded-lg overflow-hidden border border-gray-200 shadow-sm mb-4 bg-white">
                      <Image src={card.image_url} alt={card.name} fill className={`object-cover ${card.is_reversed ? "rotate-180" : ""}`} />
                    </div>
                    <span className="text-[10px] font-bold text-[#C4956A] uppercase tracking-wider mb-1">{card.position_meaning}</span>
                    <h4 className="font-bold text-gray-900">
                      {card.name} {card.is_reversed && "(Reversed)"}
                    </h4>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-3">
                      {card.is_reversed ? card.meaning_reversed : card.meaning_upright}
                    </p>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* Palmistry Specific Section */}
        {!isTarot && reading.features && (
          <div>
            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 mb-6">Structural Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-8">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <span className="block text-gray-400 text-xs uppercase font-bold mb-1">Palm Shape</span>
                <span className="font-medium text-gray-900">{reading.features.palm_shape}</span>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <span className="block text-gray-400 text-xs uppercase font-bold mb-1">Finger Structure</span>
                <span className="font-medium text-gray-900">{reading.features.finger_structure}</span>
              </div>
            </div>

            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 mb-6">Key Lines Detected</h3>
            <div className="space-y-4">
              {['life_line', 'head_line', 'heart_line', 'fate_line', 'sun_line'].map((lineKey) => {
                const lineData = reading.features[lineKey];
                if (!lineData) return null;
                const title = lineKey.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase());
                return (
                  <div key={lineKey} className="flex justify-between items-center p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                    <div>
                      <span className="font-bold text-gray-900">{title}</span>
                      <p className="text-sm text-gray-500 mt-0.5">{lineData.description}</p>
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] uppercase font-bold text-gray-400 block mb-0.5">Confidence</span>
                       <span className="text-[#C4956A] font-bold">{(lineData.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
