import Dexie, { Table } from 'dexie';
import { GeneratedMCQ, SavedMCQ } from '../types/mcq.types';

/**
 * IndexedDB Database for MCQ Storage
 */
export class MCQDatabase extends Dexie {
  // Tables
  savedMCQs!: Table<SavedMCQ, string>;
  generatedMCQs!: Table<GeneratedMCQ, string>;

  constructor() {
    super('MCQGeneratorDB');

    // Define schema
    this.version(1).stores({
      savedMCQs: 'id, topic, difficulty, chapter, subtopic, savedAt, generatedAt',
      generatedMCQs: 'id, topic, difficulty, chapter, subtopic, generatedAt, aiProvider',
    });
  }
}

// Create and export database instance
export const db = new MCQDatabase();

/**
 * Storage operations for MCQs
 */

// Save MCQ to saved collection
export async function saveMCQ(mcq: GeneratedMCQ): Promise<string> {
  const savedMCQ: SavedMCQ = {
    ...mcq,
    savedAt: new Date(),
  };

  await db.savedMCQs.put(savedMCQ);
  return mcq.id;
}

// Get all saved MCQs
export async function getSavedMCQs(): Promise<SavedMCQ[]> {
  return await db.savedMCQs.orderBy('savedAt').reverse().toArray();
}

// Get saved MCQ by ID
export async function getSavedMCQById(id: string): Promise<SavedMCQ | undefined> {
  return await db.savedMCQs.get(id);
}

// Delete saved MCQ
export async function deleteSavedMCQ(id: string): Promise<void> {
  await db.savedMCQs.delete(id);
}

// Clear all saved MCQs
export async function clearAllSavedMCQs(): Promise<void> {
  await db.savedMCQs.clear();
}

// Get count of saved MCQs
export async function getSavedMCQsCount(): Promise<number> {
  return await db.savedMCQs.count();
}

// Store generated MCQ (temporary storage during session)
export async function storeGeneratedMCQ(mcq: GeneratedMCQ): Promise<string> {
  await db.generatedMCQs.put(mcq);
  return mcq.id;
}

// Get all generated MCQs
export async function getGeneratedMCQs(): Promise<GeneratedMCQ[]> {
  return await db.generatedMCQs.orderBy('generatedAt').reverse().toArray();
}

// Clear generated MCQs (e.g., after export or session end)
export async function clearGeneratedMCQs(): Promise<void> {
  await db.generatedMCQs.clear();
}

// Search saved MCQs
export async function searchSavedMCQs(searchTerm: string): Promise<SavedMCQ[]> {
  const allMCQs = await getSavedMCQs();
  const lowerSearchTerm = searchTerm.toLowerCase();

  return allMCQs.filter(mcq => {
    return (
      mcq.topic.toLowerCase().includes(lowerSearchTerm) ||
      mcq.question.toLowerCase().includes(lowerSearchTerm) ||
      mcq.chapter?.toLowerCase().includes(lowerSearchTerm) ||
      mcq.subtopic?.toLowerCase().includes(lowerSearchTerm) ||
      mcq.hashtags.some(tag => tag.toLowerCase().includes(lowerSearchTerm))
    );
  });
}

// Filter saved MCQs by difficulty
export async function filterMCQsByDifficulty(difficulty: string): Promise<SavedMCQ[]> {
  return await db.savedMCQs.where('difficulty').equals(difficulty).toArray();
}

// Filter saved MCQs by chapter
export async function filterMCQsByChapter(chapter: string): Promise<SavedMCQ[]> {
  return await db.savedMCQs.where('chapter').equals(chapter).toArray();
}

// Get MCQs by date range
export async function getMCQsByDateRange(
  startDate: Date,
  endDate: Date
): Promise<SavedMCQ[]> {
  return await db.savedMCQs
    .where('savedAt')
    .between(startDate, endDate, true, true)
    .toArray();
}

// Export statistics
export async function getStorageStats() {
  const savedCount = await getSavedMCQsCount();
  const generatedCount = await db.generatedMCQs.count();

  const savedMCQs = await getSavedMCQs();
  const difficultyStats: Record<string, number> = {};
  const chapterStats: Record<string, number> = {};

  savedMCQs.forEach(mcq => {
    difficultyStats[mcq.difficulty] = (difficultyStats[mcq.difficulty] || 0) + 1;
    if (mcq.chapter) {
      chapterStats[mcq.chapter] = (chapterStats[mcq.chapter] || 0) + 1;
    }
  });

  return {
    savedCount,
    generatedCount,
    difficultyStats,
    chapterStats,
  };
}
