import { FilterResult } from '../types';

// Basic profanity list (expand as needed)
const PROFANITY_LIST = [
  'badword1',
  'badword2',
  // Add real words as needed
];

const STOP_PATTERNS = [
  /\b(spam|реклама)\b/i,
  /http[s]?:\/\//i, // Links
  /t\.me\//i, // Telegram links
];

export class ProfanityFilter {
  private readonly profanitySet: Set<string>;

  constructor(customWords: string[] = []) {
    this.profanitySet = new Set([...PROFANITY_LIST, ...customWords]);
  }

  /**
   * Checks text for profanity and forbidden patterns
   */
  check(text: string): FilterResult {
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/);
    
    // Check for profanity
    const blockedWords = words.filter(word => 
      this.profanitySet.has(word.replace(/[.,!?;:]/g, ''))
    );

    // Check for forbidden patterns
    const hasBlockedPattern = STOP_PATTERNS.some(pattern => 
      pattern.test(text)
    );

    const isClean = blockedWords.length === 0 && !hasBlockedPattern;

    return {
      isClean,
      blockedWords,
      filteredText: isClean ? text : this.censorText(text, blockedWords),
    };
  }

  /**
   * Censors text by replacing blocked words with asterisks
   */
  private censorText(text: string, blockedWords: string[]): string {
    let censored = text;
    blockedWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      censored = censored.replace(regex, '*'.repeat(word.length));
    });
    return censored;
  }

  /**
   * Adds custom words to the profanity list
   */
  addWords(words: string[]): void {
    words.forEach(word => this.profanitySet.add(word.toLowerCase()));
  }
}

