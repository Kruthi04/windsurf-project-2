import AsyncStorage from '@react-native-async-storage/async-storage';
import { Medication, DoseLog } from '../types';

const MEDICATIONS_KEY = '@medications';
const DOSE_LOGS_KEY = '@dose_logs';

export const StorageService = {
  // Medications
  async getMedications(): Promise<Medication[]> {
    try {
      const data = await AsyncStorage.getItem(MEDICATIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading medications:', error);
      return [];
    }
  },

  async saveMedication(medication: Medication): Promise<void> {
    try {
      const medications = await this.getMedications();
      const index = medications.findIndex(m => m.id === medication.id);
      
      if (index >= 0) {
        medications[index] = medication;
      } else {
        medications.push(medication);
      }
      
      await AsyncStorage.setItem(MEDICATIONS_KEY, JSON.stringify(medications));
    } catch (error) {
      console.error('Error saving medication:', error);
      throw error;
    }
  },

  async deleteMedication(id: string): Promise<void> {
    try {
      const medications = await this.getMedications();
      const filtered = medications.filter(m => m.id !== id);
      await AsyncStorage.setItem(MEDICATIONS_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting medication:', error);
      throw error;
    }
  },

  // Dose Logs
  async getDoseLogs(startDate?: Date, endDate?: Date): Promise<DoseLog[]> {
    try {
      const data = await AsyncStorage.getItem(DOSE_LOGS_KEY);
      let logs: DoseLog[] = data ? JSON.parse(data) : [];
      
      if (startDate || endDate) {
        logs = logs.filter(log => {
          const logDate = new Date(log.scheduledTime);
          if (startDate && logDate < startDate) return false;
          if (endDate && logDate > endDate) return false;
          return true;
        });
      }
      
      return logs;
    } catch (error) {
      console.error('Error loading dose logs:', error);
      return [];
    }
  },

  async saveDoseLog(log: DoseLog): Promise<void> {
    try {
      const logs = await this.getDoseLogs();
      const index = logs.findIndex(l => l.id === log.id);
      
      if (index >= 0) {
        logs[index] = log;
      } else {
        logs.push(log);
      }
      
      await AsyncStorage.setItem(DOSE_LOGS_KEY, JSON.stringify(logs));
    } catch (error) {
      console.error('Error saving dose log:', error);
      throw error;
    }
  },

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([MEDICATIONS_KEY, DOSE_LOGS_KEY]);
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }
};
