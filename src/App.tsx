/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShieldAlert, BookOpen, UserCircle, Save, LogOut } from 'lucide-react';
import Chat from './components/Chat';
import AnalysisPanel from './components/AnalysisPanel';
import Logo from './components/Logo';
import { Message, Observation, SessionData } from './types';
import { sendMessageToMateo } from './services/geminiService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [isMateoTyping, setIsMateoTyping] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [showSummary, setShowSummary] = useState(false);

  // Initialize or resume session
  const startSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentName.trim()) {
      setSessionActive(true);
    }
  };

  const handleSendMessage = async (text: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setIsMateoTyping(true);

    try {
      // Keep only last 10 messages for context window efficiency and cost
      const context = updatedMessages.slice(-10).map(m => ({
        role: m.role,
        text: m.text
      }));

      const responseText = await sendMessageToMateo(context);
      
      const mateoMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || '...',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, mateoMessage]);
    } catch (error) {
      console.error("Mateo connection error:", error);
      // Optional: Add an error message to the chat
    } finally {
      setIsMateoTyping(false);
    }
  };

  const handleAddObservation = (type: Observation['type'], content: string) => {
    const newObs: Observation = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
    };
    setObservations(prev => [newObs, ...prev]);
  };

  const handleRemoveObservation = (id: string) => {
    setObservations(prev => prev.filter(o => o.id !== id));
  };

  const handleExport = () => {
    const sessionData: SessionData = {
      messages,
      observations,
      studentName,
      status: 'completed',
    };
    
    // Create a text report for download
    const report = `
REPORTE DE SESIÓN CLÍNICA
-------------------------
Estudiante: ${studentName}
Fecha: ${new Date().toLocaleDateString()}
Paciente: Mateo R. (34 años, Arquitecto)

TRANSCRIPCIÓN:
${messages.map(m => `[${m.timestamp.toLocaleTimeString()}] ${m.role === 'user' ? 'Terapeuta' : 'Mateo'}: ${m.text}`).join('\n')}

ANÁLISIS METACOGNITIVO:
${observations.map(o => `[${o.type.toUpperCase()}] [${o.timestamp.toLocaleTimeString()}] ${o.content}`).join('\n')}
    `;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_sesion_mateo_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!sessionActive) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
          <div className="bg-brand-dark p-8 text-white text-center flex flex-col items-center">
            <div className="mb-6 bg-white p-2 rounded-lg">
              <Logo />
            </div>
            <h1 className="text-2xl font-bold font-sans">Simulador de Práctica Clínica</h1>
            <p className="text-slate-300 text-sm mt-2">Módulo: Entrevista con el Paciente Evitativo</p>
          </div>
          
          <div className="p-8">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-800 mb-2">Ficha del Paciente: Mateo R.</h2>
              <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-600 border border-slate-100">
                <p><strong>Edad/Ocupación:</strong> 34 años / Arquitecto Técnico.</p>
                <p><strong>Motivo:</strong> Insomnio severo e irritabilidad.</p>
                <p><strong>Personalidad:</strong> Analítico, intelectualiza emociones.</p>
                <p><strong>Apego:</strong> Evitativo / Desorganizado.</p>
              </div>
            </div>

            <form onSubmit={startSession} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Nombre del Estudiante
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Introduce tu nombre completo..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-sans"
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 bg-brand-light text-white rounded-xl font-bold text-sm tracking-wide shadow-lg hover:bg-brand-dark hover:shadow-xl transition-all"
              >
                ACCEDER A LA CONSULTA
              </button>
            </form>
          </div>
          
          <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] text-slate-500 font-medium">Gemini 3 Flash • Simulación Educativa</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-6">
          <Logo className="scale-75 origin-left" />
          <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-brand-light" />
              PACIENTE: MATEO R.
            </h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Primera Sesión • Estudiante: {studentName}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleExport()}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all"
          >
            <Save className="w-4 h-4" />
            GUARDAR SESIÓN
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 bg-brand-dark text-white hover:bg-brand-light rounded-lg text-xs font-bold transition-all"
          >
            <LogOut className="w-4 h-4" />
            FINALIZAR
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-6 flex flex-col lg:flex-row gap-6 max-w-[1600px] mx-auto w-full">
        {/* Left column: Chat */}
        <div className="flex-1 flex flex-col min-h-[600px]">
          <Chat 
            messages={messages} 
            onSendMessage={handleSendMessage} 
            isMateoTyping={isMateoTyping} 
          />
        </div>

        {/* Right column: Analysis */}
        <div className="w-full lg:w-96 flex flex-col shrink-0">
          <AnalysisPanel 
            observations={observations}
            onAddObservation={handleAddObservation}
            onRemoveObservation={handleRemoveObservation}
            onExport={handleExport}
          />
          
          <div className="mt-6 bg-green-50 border border-brand-light/20 rounded-xl p-4">
            <div className="flex items-center gap-2 text-brand-dark text-xs font-bold mb-2">
              <UserCircle className="w-4 h-4" />
              RECORDATORIO DE PERFIL
            </div>
            <p className="text-[11px] text-brand-light leading-relaxed font-medium">
              Mateo evita hablar de sentimientos. Si le preguntas "¿cómo te sientes?", divagará sobre su trabajo o su arquitectura. Intenta identificar cómo usa la lógica para distanciarse emocionalmente.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
