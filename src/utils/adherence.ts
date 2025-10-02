import { DoseLog, AdherenceStats } from '../types';
import { startOfDay, endOfDay, isWithinInterval } from 'date-fns';

export const calculateAdherence = (logs: DoseLog[], startDate?: Date, endDate?: Date): AdherenceStats => {
  let filteredLogs = logs;

  if (startDate || endDate) {
    const start = startDate ? startOfDay(startDate) : new Date(0);
    const end = endDate ? endOfDay(endDate) : new Date();

    filteredLogs = logs.filter(log => {
      const logDate = new Date(log.scheduledTime);
      return isWithinInterval(logDate, { start, end });
    });
  }

  const totalDoses = filteredLogs.length;
  const takenDoses = filteredLogs.filter(log => log.status === 'taken').length;
  const missedDoses = filteredLogs.filter(log => log.status === 'missed').length;
  const adherencePercentage = totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 0;

  return {
    totalDoses,
    takenDoses,
    missedDoses,
    adherencePercentage,
  };
};

export const getTodayAdherence = (logs: DoseLog[]): AdherenceStats => {
  const today = new Date();
  return calculateAdherence(logs, startOfDay(today), endOfDay(today));
};

export const getWeekAdherence = (logs: DoseLog[]): AdherenceStats => {
  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  return calculateAdherence(logs, weekAgo, today);
};
