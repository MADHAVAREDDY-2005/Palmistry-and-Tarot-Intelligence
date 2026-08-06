"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { tarotApi } from "@/lib/api";
import Image from "next/image";

// A mystical card back pattern
const CardBack = () => (
  <div className="w-full h-full rounded-xl border border-white/20 bg-[var(--foreground)] flex items-center justify-center p-2 relative overflow-hidden shadow-lg shadow-purple-900/20">
    <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/50 via-purple-900/50 to-black rounded-xl"></div>
    <div className="w-full h-full border border-yellow-600/30 rounded-lg flex items-center justify-center relative z-10">
      <div className="w-16 h-16 rounded-full border border-yellow-500/50 flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border border-yellow-500/30 flex items-center justify-center">
           <div className="w-8 h-8 rounded-full border border-yellow-500/10"></div>
        </div>
      </div>
      <div className="absolute top-2 left-2 text-yellow-600/50 text-xl font-serif">✧</div>
      <div className="absolute bottom-2 right-2 text-yellow-600/50 text-xl font-serif">✧</div>
    </div>
  </div>
);

export default function TarotReadingPage() {
  const router = useRouter();
  const [spreads, setSpreads] = useState([]);
  const [selectedSpread, setSelectedSpread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [readingState, setReadingState] = useState("selection"); // selection, shuffling, picking, reveal
  const [drawnCards, setDrawnCards] = useState([]);
  const [pickedIndices, setPickedIndices] = useState([]);
  const [readingReport, setReadingReport] = useState(null);
  const [readingInsights, setReadingInsights] = useState(null);
  
  // To track which card is actively being viewed in the reveal state
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  useEffect(() => {
    fetchSpreads();
  }, []);

  const fetchSpreads = async () => {
    try {
      const data = await tarotApi.getSpreads();
      setSpreads(data);
    } catch (error) {
      console.error("Failed to fetch spreads", error);
    } finally {
      setLoading(false);
    }
  };

  const startReading = async () => {
    if (!selectedSpread) return;
    setReadingState("shuffling");
    
    // Call the API in the background while shuffling
    try {
      const result = await tarotApi.drawCards(selectedSpread.id);
      setDrawnCards(result.cards);
      setReadingReport(result.report);
      setReadingInsights(result.insights);
      
      // Simulate shuffling time
      setTimeout(() => {
        setReadingState("picking");
      }, 2500);
      
    } catch (error) {
      console.error("Failed to draw cards", error);
      alert("Failed to start reading. Are you logged in?");
      setReadingState("selection");
    }
  };

  const handleCardPick = (index) => {
    if (readingState !== "picking") return;
    
    if (!pickedIndices.includes(index)) {
      const newPicked = [...pickedIndices, index];
      setPickedIndices(newPicked);
      
      // If we've picked enough cards for the spread
      if (newPicked.length === selectedSpread.positions.length) {
        setTimeout(() => {
          setReadingState("reveal");
          setActiveCardIndex(0);
        }, 800);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--foreground)] flex items-center justify-center text-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-24 border border-yellow-600/50 rounded-md mb-4 flex items-center justify-center">
            <span className="text-yellow-600 font-serif">✧</span>
          </div>
          <p className="text-yellow-600 tracking-widest uppercase text-sm">Consulting the Deck...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-yellow-900/50">
      {/* Background ambient glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
        
        {/* Header */}
        <header className="mb-12 text-center relative">
          <button 
            onClick={() => router.push('/')}
            className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-yellow-500 transition-colors"
          >
            ← Back
          </button>
          <h1 className="text-4xl md:text-6xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-700 mb-4 drop-shadow-sm">
            Mystic Tarot
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto font-light tracking-wide">
            Seek guidance from the ancient wisdom. Select a spread to reveal the hidden currents of your life.
          </p>
        </header>

        {/* State: Spread Selection */}
        {readingState === "selection" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {spreads.map((spread) => (
              <div 
                key={spread.id} 
                className={`group relative rounded-2xl p-1 cursor-pointer transition-all duration-500 hover:scale-[1.02] ${selectedSpread?.id === spread.id ? 'bg-gradient-to-br from-yellow-600 to-purple-900 shadow-xl shadow-purple-900/30' : 'bg-white/5 hover:bg-white/10'}`}
                onClick={() => setSelectedSpread(spread)}
              >
                <div className="h-full w-full bg-[#111] rounded-xl p-6 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute -top-10 -right-10 text-9xl text-white/[0.03] font-serif group-hover:scale-110 transition-transform duration-700">
                    ✧
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif text-yellow-500 mb-2">{spread.name}</h3>
                    <p className="text-gray-400 text-sm mb-4 leading-relaxed">{spread.description}</p>
                  </div>
                  <div className="text-xs text-yellow-600/80 font-mono tracking-widest uppercase">
                    {spread.positions.length} Cards
                  </div>
                </div>
              </div>
            ))}
            
            <div className="col-span-full mt-10 flex justify-center">
              <button 
                onClick={startReading}
                disabled={!selectedSpread}
                className={`px-12 py-4 rounded-full font-serif text-lg tracking-widest uppercase transition-all duration-300 shadow-lg ${selectedSpread ? 'bg-gradient-to-r from-yellow-700 to-yellow-500 text-black hover:shadow-yellow-500/25 hover:scale-105' : 'bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'}`}
              >
                Start Reading
              </button>
            </div>
          </div>
        )}

        {/* State: Shuffling */}
        {readingState === "shuffling" && (
          <div className="flex flex-col items-center justify-center h-[60vh] space-y-12">
            <div className="relative w-48 h-72">
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute inset-0 transition-all duration-1000 ease-in-out"
                  style={{
                    transform: `rotate(${Math.sin((Date.now() + i*100)) * 15}deg) translateX(${Math.cos((Date.now() + i*100)) * 20}px)`,
                    animation: `shuffle ${1.5 + (i * 0.2)}s infinite alternate ease-in-out`
                  }}
                >
                  <CardBack />
                </div>
              ))}
            </div>
            <p className="text-yellow-500 font-serif text-xl tracking-widest animate-pulse">Shuffling the Deck...</p>
          </div>
        )}

        {/* State: Picking */}
        {readingState === "picking" && (
          <div className="flex flex-col items-center">
            <p className="text-2xl font-serif text-yellow-500 mb-8 text-center animate-pulse">
              Select {selectedSpread.positions.length - pickedIndices.length} {selectedSpread.positions.length - pickedIndices.length === 1 ? 'card' : 'cards'}
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 max-w-5xl mx-auto mt-12">
              {[...Array(22)].map((_, i) => {
                const isPicked = pickedIndices.includes(i);
                return (
                  <div 
                    key={i}
                    onClick={() => handleCardPick(i)}
                    className={`w-20 h-32 md:w-24 md:h-36 transition-all duration-500 cursor-pointer ${isPicked ? 'opacity-0 scale-50' : 'hover:-translate-y-4 hover:shadow-xl hover:shadow-yellow-500/20'}`}
                    style={{
                      transform: isPicked ? '' : `rotate(${(i - 10.5) * 3}deg) translateY(${Math.abs(i - 10.5) * 4}px)`,
                      transformOrigin: 'bottom center'
                    }}
                  >
                    <CardBack />
                  </div>
                );
              })}
            </div>
            
            <div className="mt-20 flex gap-4 overflow-x-auto p-4 max-w-full justify-center min-h-[160px]">
              {selectedSpread.positions.map((pos, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className={`w-20 h-32 md:w-24 md:h-36 border-2 border-dashed ${pickedIndices.length > i ? 'border-yellow-500' : 'border-gray-700'} rounded-xl flex items-center justify-center transition-colors duration-500`}>
                    {pickedIndices.length > i ? (
                      <div className="w-full h-full animate-fade-in">
                        <CardBack />
                      </div>
                    ) : (
                      <span className="text-gray-700 font-serif">{i + 1}</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 mt-2 font-mono uppercase tracking-wider whitespace-nowrap overflow-hidden text-ellipsis w-24 text-center">
                    {pos}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* State: Reveal */}
        {readingState === "reveal" && drawnCards.length > 0 && (
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Left Column: Spread Visualization & List */}
            <div className="lg:w-1/3 flex flex-col gap-6">
              <h2 className="text-3xl font-serif text-yellow-500 border-b border-white/10 pb-4">{selectedSpread.name}</h2>
              
              <div className="grid grid-cols-2 gap-4">
                 {drawnCards.map((drawnCard, index) => (
                    <div 
                      key={index} 
                      className={`cursor-pointer transition-all duration-300 p-2 rounded-xl flex flex-col items-center gap-2 ${activeCardIndex === index ? 'bg-white/10 ring-1 ring-yellow-500/50' : 'hover:bg-white/5'}`}
                      onClick={() => setActiveCardIndex(index)}
                    >
                      <div className="text-xs text-yellow-600/80 font-mono tracking-widest uppercase text-center h-8 flex items-end justify-center">{drawnCard.position_name}</div>
                      
                      {/* Mini Card Flip Animation */}
                      <div className="relative w-16 h-24 md:w-24 md:h-36 [perspective:1000px] group">
                         <div className={`w-full h-full transition-transform duration-1000 [transform-style:preserve-3d] ${activeCardIndex === index ? '[transform:rotateY(180deg)]' : ''}`}>
                            <div className="absolute inset-0 [backface-visibility:hidden]">
                               <CardBack />
                            </div>
                            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-xl overflow-hidden border border-white/20 shadow-md">
                               <img 
                                 src={`/tarot-cards/${drawnCard.card.img}`} 
                                 alt={drawnCard.card.name} 
                                 className={`w-full h-full object-cover ${drawnCard.is_reversed ? 'rotate-180' : ''}`}
                               />
                            </div>
                         </div>
                      </div>
                      <div className="text-sm font-serif text-center mt-1 text-gray-300">
                        {drawnCard.card.name}
                        {drawnCard.is_reversed && <span className="block text-[10px] text-red-400 uppercase tracking-widest mt-0.5">Reversed</span>}
                      </div>
                    </div>
                 ))}
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button
                  onClick={() => setReadingState("synthesis")}
                  className="p-4 rounded-lg bg-gradient-to-r from-yellow-700 to-yellow-500 text-black hover:scale-105 transition-transform w-full uppercase tracking-widest text-sm font-bold shadow-lg shadow-yellow-500/20"
                >
                  View AI Synthesis ✨
                </button>
                <button
                  onClick={() => { setReadingState("selection"); setPickedIndices([]); setSelectedSpread(null); }}
                  className="p-3 rounded-lg border border-white/10 text-gray-400 hover:text-yellow-500 hover:border-yellow-500/30 transition-colors w-full uppercase tracking-widest text-sm"
                >
                  New Reading
                </button>
              </div>
            </div>

            {/* Right Column: Active Card Detailed View */}
            <div className="lg:w-2/3 bg-[#111] border border-white/10 rounded-3xl p-6 md:p-10 relative overflow-hidden backdrop-blur-sm shadow-2xl">
               <div className="absolute top-0 left-0 w-16 h-16 border-t border-l border-yellow-600/30 rounded-tl-3xl"></div>
               <div className="absolute bottom-0 right-0 w-16 h-16 border-b border-r border-yellow-600/30 rounded-br-3xl"></div>
               
               {(() => {
                 const active = drawnCards[activeCardIndex];
                 if (!active) return null;
                 
                 const meaningKeywords = active.is_reversed 
                    ? active.card.meanings.shadow 
                    : active.card.meanings.light;

                 return (
                    <div className="flex flex-col md:flex-row gap-8 animate-fade-in-up">
                       
                       {/* Large Card Image */}
                       <div className="flex-shrink-0 flex justify-center">
                          <div className="relative w-56 h-80 md:w-72 md:h-[28rem] rounded-xl overflow-hidden shadow-2xl shadow-yellow-900/10 border border-white/20 group">
                             <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10 pointer-events-none"></div>
                             <img 
                               src={`/tarot-cards/${active.card.img}`} 
                               alt={active.card.name} 
                               className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${active.is_reversed ? 'rotate-180' : ''}`}
                             />
                          </div>
                       </div>
                       
                       {/* Interpretation Content */}
                       <div className="flex-grow flex flex-col h-full max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
                          <div className="text-yellow-600 font-mono text-sm tracking-widest uppercase mb-2 border-b border-white/5 pb-2 inline-block">
                             Position {activeCardIndex + 1} : {active.position_name}
                          </div>
                          
                          <h3 className="text-4xl md:text-5xl font-serif text-white mb-3 mt-2 flex items-center gap-3">
                             {active.card.name}
                             {active.is_reversed && (
                                <span className="px-3 py-1 bg-red-900/20 text-red-400 border border-red-900/30 rounded-full text-[10px] font-sans tracking-widest uppercase align-middle">
                                  Reversed
                                </span>
                             )}
                          </h3>
                          
                          <div className="flex flex-wrap gap-2 mb-8">
                            {active.card.keywords.map((kw, idx) => (
                              <span key={idx} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] text-gray-300 uppercase tracking-widest">
                                {kw}
                              </span>
                            ))}
                          </div>
                          
                          <div className="space-y-8 flex-grow">
                             <div>
                                <h4 className="text-yellow-500 font-serif text-xl border-b border-white/10 pb-2 mb-4 flex items-center gap-2">
                                  <span>✧</span> Fortune Telling
                                </h4>
                                <ul className="list-disc list-inside text-gray-300 space-y-2 font-light text-sm md:text-base">
                                  {active.card.fortune_telling.map((ft, idx) => (
                                    <li key={idx} className="leading-relaxed">{ft}</li>
                                  ))}
                                </ul>
                             </div>
                             
                             <div>
                                <h4 className="text-yellow-500 font-serif text-xl border-b border-white/10 pb-2 mb-4 flex items-center gap-2">
                                  <span>{active.is_reversed ? "☾" : "☼"}</span> {active.is_reversed ? "Shadow Meanings" : "Light Meanings"}
                                </h4>
                                <ul className="list-disc list-inside text-gray-300 space-y-2 font-light text-sm md:text-base">
                                  {meaningKeywords.map((meaning, idx) => (
                                    <li key={idx} className="leading-relaxed">{meaning}</li>
                                  ))}
                                </ul>
                             </div>
                             
                             <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-400">
                                   <div><strong className="text-yellow-600/70 font-mono uppercase text-[10px] block mb-1">Arcana</strong> {active.card.arcana}</div>
                                   <div><strong className="text-yellow-600/70 font-mono uppercase text-[10px] block mb-1">Suit</strong> {active.card.suit}</div>
                                   <div><strong className="text-yellow-600/70 font-mono uppercase text-[10px] block mb-1">Numerology</strong> {active.card.number}</div>
                                   {active.card["Archetype"] && (
                                     <div className="col-span-full mt-2 pt-2 border-t border-white/5"><strong className="text-yellow-600/70 font-mono uppercase text-[10px] block mb-1">Archetype</strong> {active.card["Archetype"]}</div>
                                   )}
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                 );
               })()}
            </div>
          </div>
        )}

        {/* State: Synthesis */}
        {readingState === "synthesis" && (
          <div className="flex flex-col gap-10 max-w-4xl mx-auto bg-[#111] border border-yellow-600/30 rounded-3xl p-8 md:p-12 shadow-2xl shadow-yellow-900/10 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-serif text-yellow-500 text-center mb-6">Your Reading Synthesis</h2>
            
            {readingReport ? (
              <div className="prose prose-invert prose-yellow max-w-none">
                <p className="text-gray-300 leading-relaxed text-lg mb-10 font-light text-center max-w-3xl mx-auto italic">
                  "{readingReport}"
                </p>
                
                {readingInsights && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(readingInsights).map(([category, insight]) => (
                      <div key={category} className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors">
                        <h4 className="text-yellow-500 font-serif text-xl border-b border-white/10 pb-2 mb-3">{category}</h4>
                        <p className="text-gray-400 text-sm leading-relaxed">{insight}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-10">AI Synthesis is not available for this reading.</div>
            )}
            
            <div className="flex gap-4 justify-center mt-12 border-t border-white/10 pt-8">
              <button
                onClick={() => setReadingState("reveal")}
                className="px-8 py-3 rounded-lg border border-white/10 text-gray-400 hover:text-white transition-colors"
              >
                Back to Cards
              </button>
              <button
                onClick={() => { setReadingState("selection"); setPickedIndices([]); setSelectedSpread(null); }}
                className="px-8 py-3 rounded-lg bg-gradient-to-r from-yellow-700 to-yellow-500 text-black font-bold tracking-widest uppercase hover:scale-105 transition-transform"
              >
                New Reading
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
