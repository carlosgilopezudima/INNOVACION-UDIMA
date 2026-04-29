export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Observation {
  id: string;
  type: 'defensa' | 'apego' | 'sintoma' | 'nota';
  content: string;
  timestamp: Date;
}

export interface SessionData {
  messages: Message[];
  observations: Observation[];
  studentName: string;
  status: 'active' | 'completed';
}
