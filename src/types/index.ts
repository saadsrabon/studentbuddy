// Core types for the Student Life Toolkit

export interface Class {
  id: string;
  subject: string;
  instructor: string;
  day: string;
  startTime: string;
  endTime: string;
  location?: string;
  color: SubjectColor;
}

export interface BudgetEntry {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
}

export interface StudyTask {
  id: string;
  subject: string;
  topic: string;
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  completed: boolean;
  estimatedTime?: number; // in minutes
  notes?: string;
}

export interface Question {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  question: string;
  options?: string[]; // for multiple choice
  correctAnswer: string;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
}

export interface StudySession {
  id: string;
  subject: string;
  duration: number; // in minutes
  date: string;
  type: 'focus' | 'break' | 'longBreak';
  completed: boolean;
}

export type SubjectColor = 'math' | 'science' | 'english' | 'history' | 'art' | 'general';

export interface AppData {
  classes: Class[];
  budgetEntries: BudgetEntry[];
  studyTasks: StudyTask[];
  questions: Question[];
  studySessions: StudySession[];
}