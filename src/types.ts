/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Chapter {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
  section: "Virtue" | "Wealth" | "Love";
  sectionTamil: "அறத்துப்பால்" | "பொருட்பால்" | "இன்பத்துப்பால்";
  iyal: string;
  iyalEnglish: string;
}

export interface Kural {
  number: number;
  line1: string;
  line2: string;
  transliteration: string;
  translation: string;
  explanationTamil: string;
  explanationEnglish: string;
}

export interface DetailedKural {
  number: number;
  line1: string;
  line2: string;
  transliteration: string;
  section: string;
  sectionTamil: string;
  chapter: string;
  chapterTamil: string;
  translations: Record<string, string>;
  wordByWord: {
    word: string;
    meaning: string;
  }[];
  moralMeaning: string;
  practicalApplication: string;
  detailedExplanations: Record<string, string>;
}
