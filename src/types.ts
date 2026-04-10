export type QuestionType = 'fill_in_blank' | 'multiple_choice' | 'rewrite' | 'reorder' | 'speaking';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';

export interface Question {
  id: number;
  question: string | string[];
  options?: string[];
  answer: string;
}

export interface ExerciseSet {
  tense: string;
  type: QuestionType;
  difficulty: Difficulty;
  instructions: string;
  questions: Question[];
}

export interface AppData {
  app: string;
  level: string;
  exercises: ExerciseSet[];
}

export interface SpeakingFeedback {
  score: number;
  transcription: string;
  feedback: string;
  pronunciationTips: string;
}
