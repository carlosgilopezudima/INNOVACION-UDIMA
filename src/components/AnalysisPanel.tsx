import React, { useState } from 'react';
import { Plus, Trash2, Shield, Brain, Activity, FileText, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Observation } from '../types';

interface AnalysisPanelProps {
  observations: Observation[];
  onAddObservation: (type: Observation['type'], content: string) => void;
  onRemoveObservation: (id: string) => void;
  onExport: () => void;
}

export default function AnalysisPanel({ observations, onAddObservation, onRemoveObservation, onExport }: AnalysisPanelProps) {
  const [newNote, setNewNote] = useState('');
  const [selectedType, setSelectedType] = useState<Observation['type']>('nota');

  const handleAdd = () => {
    if (newNote.trim()) {
      onAddObservation(selectedType, newNote);
      setNewNote('');
    }
  };

  const typeConfig = {
    defensa: { label: 'Mec. Defensa', icon: Shield, color: 'bg-amber-100 text-amber-700 border-amber-200' },
    apego: { label: 'Estilo Apego', icon: Brain, iconColor: 'text-purple-600', color: 'bg-purple-100 text-purple-700 border-purple-200' },
    sintoma: { label: 'Síntoma', icon: Activity, color: 'bg-red-100 text-red-700 border-red-200' },
    nota: { label: 'Nota Clínica', icon: FileText, color: 'bg-slate-100 text-slate-700 border-slate-200' },
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 border border-slate-200 rounded-xl shadow-inner overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Brain className="w-5 h-5 text-brand-light" />
          Análisis Metacognitivo
        </h3>
        <button
          onClick={onExport}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-2 text-xs font-semibold"
        >
          <Download className="w-4 h-4" />
          Reporte
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Input area */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 space-y-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(typeConfig) as Array<Observation['type']>).map((type) => {
              const Config = typeConfig[type];
              return (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${
                    selectedType === type
                      ? Config.color
                      : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'
                  }`}
                >
                  {Config.label}
                </button>
              );
            })}
          </div>
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Anota tus observaciones clínicas aquí..."
            className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-light min-h-[80px] resize-none"
          />
          <button
            onClick={handleAdd}
            disabled={!newNote.trim()}
            className="w-full py-2 bg-brand-dark text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 hover:bg-brand-light transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Añadir Observación
          </button>
        </div>

        {/* Timeline of observations */}
        <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
          <AnimatePresence initial={false}>
            {observations.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs italic">
                No hay observaciones registradas aún.
              </div>
            ) : (
              observations.map((obs) => {
                const Config = typeConfig[obs.type];
                const Icon = Config.icon;
                return (
                  <motion.div
                    key={obs.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-3 bg-white rounded-lg border border-slate-200 shadow-sm relative group"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-1.5 rounded-md ${Config.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-tighter opacity-70">
                            {Config.label}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {obs.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-normal break-words">
                          {obs.content}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveObservation(obs.id)}
                      className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-auto p-4 bg-slate-100 border-t border-slate-200">
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-2">
          <div className="w-1.5 h-1.5 bg-brand-light rounded-full"></div>
          Guía de Análisis
        </div>
        <ul className="text-[10px] text-slate-600 space-y-1 ml-2">
          <li>• Identifica la **intelectualización** de Mateo.</li>
          <li>• Observa respuestas evasivas ante afectos.</li>
          <li>• Nota su lenguaje técnico como escudo.</li>
        </ul>
      </div>
    </div>
  );
}
