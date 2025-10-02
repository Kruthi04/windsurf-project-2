import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Medication } from '../types';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.warn('Failed to get push notification permissions');
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('medication-reminders', {
        name: 'Medication Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    return true;
  },

  async scheduleMedicationReminders(medication: Medication): Promise<string[]> {
    const notificationIds: string[] = [];

    for (const schedule of medication.schedule) {
      const [hours, minutes] = schedule.time.split(':').map(Number);

      for (const day of schedule.days) {
        const trigger: Notifications.WeeklyTriggerInput = {
          weekday: day === 0 ? 1 : day + 1, // Expo uses 1-7 (Sunday=1)
          hour: hours,
          minute: minutes,
          repeats: true,
        };

        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: '💊 Time for Your Medication',
            body: `It's time to take ${medication.name} (${medication.dosage})`,
            sound: true,
            priority: Notifications.AndroidNotificationPriority.HIGH,
            data: {
              medicationId: medication.id,
              medicationName: medication.name,
              scheduledTime: schedule.time,
            },
          },
          trigger,
        });

        notificationIds.push(id);
      }
    }

    return notificationIds;
  },

  async cancelMedicationReminders(notificationIds: string[]): Promise<void> {
    await Notifications.cancelScheduledNotificationsAsync(notificationIds);
  },

  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },

  async getAllScheduledNotifications() {
    return await Notifications.getAllScheduledNotificationsAsync();
  },

  // Immediate notification for testing
  async sendImmediateNotification(medication: Medication): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '💊 Time for Your Medication',
        body: `It's time to take ${medication.name} (${medication.dosage})`,
        sound: true,
        data: {
          medicationId: medication.id,
          medicationName: medication.name,
        },
      },
      trigger: null, // Immediate
    });
  },
};
