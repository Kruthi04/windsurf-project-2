import { format, parseISO, isToday, isPast, isFuture } from 'date-fns';

export const formatTime = (time: string): string => {
  // Input: "14:30" -> Output: "2:30 PM"
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes);
  return format(date, 'h:mm a');
};

export const formatDate = (dateString: string): string => {
  const date = parseISO(dateString);
  return format(date, 'MMM d, yyyy');
};

export const formatDateTime = (dateString: string): string => {
  const date = parseISO(dateString);
  return format(date, 'MMM d, h:mm a');
};

export const getDayName = (dayIndex: number): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayIndex];
};

export const getDayShortName = (dayIndex: number): string => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[dayIndex];
};

export const isScheduledForToday = (time: string, days: number[]): boolean => {
  const today = new Date().getDay();
  return days.includes(today);
};

export const getNextScheduledTime = (time: string, days: number[]): Date => {
  const [hours, minutes] = time.split(':').map(Number);
  const now = new Date();
  const today = now.getDay();
  
  // Check if scheduled for today and time hasn't passed
  if (days.includes(today)) {
    const scheduledToday = new Date();
    scheduledToday.setHours(hours, minutes, 0, 0);
    if (isFuture(scheduledToday)) {
      return scheduledToday;
    }
  }
  
  // Find next scheduled day
  for (let i = 1; i <= 7; i++) {
    const nextDay = (today + i) % 7;
    if (days.includes(nextDay)) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + i);
      nextDate.setHours(hours, minutes, 0, 0);
      return nextDate;
    }
  }
  
  // Fallback (shouldn't happen if days array is not empty)
  const fallback = new Date();
  fallback.setHours(hours, minutes, 0, 0);
  return fallback;
};

export const generateDoseId = (): string => {
  return `dose_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const generateMedicationId = (): string => {
  return `med_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
