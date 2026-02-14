// 数据类型定义

export type Identity = '心动恋人' | '灵魂伴侣' | '暧昧观察';

export type ArticleStyle = 'romantic' | 'humorous' | 'insightful';

export interface Answer {
  questionId: number;
  question: string;
  answer: string;
  wordCount: number;
  timestamp: Date;
  isSkipped: boolean;
}

export interface ScoreDetails {
  length_score: number;
  emotion_score: number;
  sincerity_score: number;
}

export interface ScoreResult {
  total_score: number;
  score_details: ScoreDetails;
  highlights: string[];
}

export interface ValentineSession {
  id: string;
  identity: Identity;
  createdAt: Date;
  questions: string[];
  questionsSource: 'hybrid' | 'ai' | 'preset';
  answers: Answer[];
  currentQuestionIndex: number;
  score?: number;
  scoreDetails?: ScoreDetails;
  title?: string;
  article?: string;
  articleStyle?: ArticleStyle;
  highlights?: string[];
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  userName?: string;  // 用户的名字(用于称呼)
  partnerName?: string;  // 伴侣的名字(用于署名)
}
