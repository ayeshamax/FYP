import AsyncStorage from '@react-native-async-storage/async-storage';
import { DetectionResult, HistoryFilter } from '../types';

const HISTORY_STORAGE_KEY = 'detection_history';

export class HistoryService {
  static async saveResult(result: DetectionResult): Promise<void> {
    try {
      // Save to AsyncStorage for offline access (skip Firestore for now)
      const existingHistory = await this.getLocalHistory();
      const updatedHistory = [result, ...existingHistory];
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch (error: any) {
      throw new Error(`Failed to save result: ${error.message}`);
    }
  }

  static async getHistory(userId: string, filter?: HistoryFilter): Promise<DetectionResult[]> {
    try {
      // Use local storage for now (skip Firestore)
      const results = await this.getLocalHistory();

      // Apply filters
      let filteredResults = results;

      if (filter?.type && filter.type !== 'all') {
        filteredResults = filteredResults.filter(result => result.fileType === filter.type);
      }

      if (filter?.searchQuery) {
        const searchLower = filter.searchQuery.toLowerCase();
        filteredResults = filteredResults.filter(result => 
          result.filename.toLowerCase().includes(searchLower)
        );
      }

      return filteredResults;
    } catch (error) {
      console.warn('Failed to get history:', error);
      return [];
    }
  }

  static async getLocalHistory(): Promise<DetectionResult[]> {
    try {
      const historyJson = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (historyJson) {
        const history = JSON.parse(historyJson);
        return history.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
      }
      return [];
    } catch (error) {
      console.error('Failed to get local history:', error);
      return [];
    }
  }

  static async deleteResult(resultId: string): Promise<void> {
    try {
      // Delete from local storage only
      const localHistory = await this.getLocalHistory();
      const updatedHistory = localHistory.filter(item => item.id !== resultId);
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch (error: any) {
      throw new Error(`Failed to delete result: ${error.message}`);
    }
  }

  static async clearHistory(userId: string): Promise<void> {
    try {
      // Clear local storage only
      await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (error: any) {
      throw new Error(`Failed to clear history: ${error.message}`);
    }
  }
}
