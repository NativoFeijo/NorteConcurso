export interface Subject {
  id: number;
  name: string;
}

export interface Banca {
  id: number;
  name: string;
}

export interface Career {
  id: number;
  name: string;
}

export interface Question {
  id: number;
  subject_id: number;
  subject_name: string;
  banca_id: number;
  banca_name: string;
  career_id: number;
  career_name: string;
  text: string;
  options: string[];
  correct_option: number;
  explanation: string;
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  year?: number;
  is_answered?: boolean;
  image_url?: string;
}

export interface Stats {
  total: number;
  correct: number;
  wrong: number;
  bySubject: {
    name: string;
    total: number;
    correct: number;
  }[];
  daily?: {
    date: string;
    total: number;
  }[];
}

export interface User {
  id: number;
  email: string;
  role: 'user' | 'admin';
  plan: 'free' | 'pro' | 'elite';
  created_at: string;
  avatar_url?: string;
}

export interface Payment {
  id: number;
  user_id: number;
  email?: string;
  amount: number;
  method: 'pix' | 'card';
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
}

export interface AdminStats {
  totalUsers: number;
  totalRevenue: number;
  activePlans: { plan: string; count: number }[];
}
