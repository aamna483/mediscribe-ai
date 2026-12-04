"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mic, Square, Save, LogOut, FileText, Pill, Clock, Activity, Printer, Trash2, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Prescription = {
  id: string;
  medicine: string;
  dosage: string;
  frequency: string;
  rawText: string;
};

export default function Dashboard() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const recognitionRef = useRef<any>(null);
  const router = useRouter();

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US"; 

      recognition.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          }
        }
        if (finalTranscript) setTranscript((prev) => prev + finalTranscript);
      };

      recognition.onerror = () => setIsRecording(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const startRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
      setIsRecording(true);
    } else {
      alert("Please use Google Chrome for Voice recognition.");
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const processTranscription = () => {
    if (!transcript.trim()) return;

    const text = transcript.toLowerCase();
    
    let medicineName = "Unknown Medicine";
    const commonMedicines = ["panadol", "paracetamol", "brufen", "augmentin", "motilium", "risek", "ponstan", "calpol", "arinate"];
    for (let med of commonMedicines) {
      if (text.includes(med)) {
        medicineName = med.charAt(0).toUpperCase() + med.slice(1);
        break;
      }
    }

    const dosageMatch = text.match(/(\d+)\s*(mg|ml|mcg|g)\b/);
    const dosage = dosageMatch ? dosageMatch[0].toUpperCase() : "N/A";

    let frequency = "As directed";
    if (text.includes("twice") || text.includes("two times") || text.includes("morning and night")) {
      frequency = "1-0-1 (Morning & Night)";
    } else if (text.includes("three times") || text.includes("thrice")) {
      frequency = "1-1-1 (Three times)";
    } else if (text.includes("once") || text.includes("daily") || text.includes("morning")) {
      frequency = "1-0-0 (Morning)";
    } else if (text.includes("night") || text.includes("evening")) {
      frequency = "0-0-1 (Night)";
    }

    const newPrescription: Prescription = {
      id: Date.now().toString(),
      medicine: medicineName,
      dosage: dosage,
      frequency: frequency,
      rawText: transcript,
    };

    setPrescriptions([newPrescription, ...prescriptions]);
    setTranscript(""); 
  };

  const deletePrescription = (id: string) => {
    setPrescriptions(prescriptions.filter(rx => rx.id !== id));
  };

  const handlePrint = () => {
    window.print(); // Browser ka default print dialog khul jayega (Save as PDF bhi kar sakti hain)
  };

  const handleLogout = () => {
    document.cookie = "doctor_session=; path=/; max-age=0";
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-blue-200">
      {/* Modern Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200 sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-200">
              <Activity className="text-white" size={24} />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">MediScribe <span className="text-blue-600">AI</span></h1>
          </motion.div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-sm font-medium text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
              <ShieldCheck size={16} /> Secure Session
            </div>
            <button onClick={handleLogout} className="flex items-center gap-2 text-slate-500 hover:text-red-600 font-medium transition-colors bg-white px-4 py-2 rounded-lg border border-slate-200 hover:border-red-200 hover:bg-red-50">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recording Area (4 Cols) */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="lg:col-span-4 space-y-6 print:hidden">
          <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Mic size={20} /></div> Voice Dictation
            </h2>
            
            <div className="flex flex-col items-center justify-center py-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 mb-6 relative overflow-hidden">
              {/* Pulsing ring animation behind mic */}
              {isRecording && (
                <motion.div 
                  animate={{ scale: [1, 1.5, 2], opacity: [0.5, 0.2, 0] }} 
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute w-24 h-24 bg-red-500 rounded-full"
                />
              )}
              
              {!isRecording ? (
                <button onClick={startRecording} className="relative z-10 flex flex-col items-center gap-3 group">
                  <div className="bg-white p-6 rounded-full shadow-lg border border-slate-100 group-hover:scale-110 transition-transform duration-300">
                    <Mic size={32} className="text-blue-600" />
                  </div>
                  <span className="text-sm font-bold text-slate-600">Click to Speak</span>
                </button>
              ) : (
                <button onClick={stopRecording} className="relative z-10 flex flex-col items-center gap-3 group">
                  <div className="bg-red-500 p-6 rounded-full shadow-xl shadow-red-200 group-hover:scale-110 transition-transform duration-300">
                    <Square size={32} className="text-white fill-white" />
                  </div>
                  <span className="text-sm font-bold text-red-500 animate-pulse">Recording... Tap to stop</span>
                </button>
              )}
            </div>

            <div className="relative">
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Speak or type here... e.g., Prescribe Panadol 500mg twice a day."
                className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-slate-700 mb-4 font-medium"
              />
              <div className="absolute bottom-6 right-4 text-xs text-slate-400 font-medium">
                {transcript.split(' ').filter(w => w).length} words
              </div>
            </div>

            <button
              onClick={processTranscription}
              disabled={!transcript.trim()}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl group"
            >
              <Save size={20} className="group-hover:scale-110 transition-transform" /> Extract & Save to Rx
            </button>
          </div>
        </motion.div>

        {/* Right Column: Prescription Table (8 Cols) */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="lg:col-span-8">
          <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 border border-slate-100 min-h-[600px] flex flex-col">
            
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600"><FileText size={22} /></div> 
                Patient Prescription
              </h2>
              {prescriptions.length > 0 && (
                <button onClick={handlePrint} className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl font-bold hover:bg-indigo-100 transition-colors print:hidden">
                  <Printer size={18} /> Print / PDF
                </button>
              )}
            </div>

            {prescriptions.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
                  <Pill size={64} className="mb-6 opacity-20 text-slate-500" />
                </motion.div>
                <p className="text-lg font-medium text-slate-500">No medicines added yet</p>
                <p className="text-sm mt-1">Start recording to generate prescription.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-100">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                      <th className="p-5 rounded-tl-2xl w-1/4">Medicine</th>
                      <th className="p-5 w-1/4">Dosage</th>
                      <th className="p-5 w-1/3">Frequency</th>
                      <th className="p-5 rounded-tr-2xl text-center print:hidden">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <AnimatePresence>
                      {prescriptions.map((rx) => (
                        <motion.tr 
                          key={rx.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20, backgroundColor: "#fee2e2" }}
                          className="hover:bg-slate-50/80 transition-colors group"
                        >
                          <td className="p-5">
                            <div className="flex items-center gap-3 font-bold text-slate-800 text-lg">
                              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Pill size={18} /></div>
                              {rx.medicine}
                            </div>
                          </td>
                          <td className="p-5 text-slate-700">
                            <span className="bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm">
                              {rx.dosage}
                            </span>
                          </td>
                          <td className="p-5 text-slate-600 font-medium">
                            <div className="flex items-center gap-2">
                              <Clock size={16} className="text-indigo-400" />
                              {rx.frequency}
                            </div>
                          </td>
                          <td className="p-5 text-center print:hidden">
                            <button 
                              onClick={() => deletePrescription(rx.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                              title="Delete Medicine"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}

            {/* Print Footer Details */}
            {prescriptions.length > 0 && (
              <div className="mt-auto pt-10 text-center text-slate-400 text-sm hidden print:block">
                <p className="font-bold text-slate-800 text-lg mb-1">MediScribe Clinic</p>
                <p>Generated via MediScribe AI System</p>
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}