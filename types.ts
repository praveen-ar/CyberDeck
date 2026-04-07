export interface Card {
  id: string;
  front: string;
  back: string;
  deckId: string;
  createdAt: number;
  // SRS Fields
  interval: number; // Days until next review
  repetition: number; // Number of successful reviews
  easeFactor: number; // Difficulty multiplier (default 2.5)
  nextReviewDate: number; // Timestamp of next review
}

export interface Deck {
  id: string;
  name: string;
  description?: string;
  cardCount: number;
}

export enum SRSRating {
  AGAIN = 0, // Complete blackout, reset
  HARD = 1,  // Correct but difficult
  GOOD = 2,  // Correct with some hesitation
  EASY = 3   // Perfect recall
}

export type ViewState = 'HOME' | 'STUDY' | 'CREATE_DECK' | 'ADD_CARD' | 'AI_GENERATOR';
