import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Profile } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Re-creates all reminders from the profile. Safe to call on every change. */
export async function scheduleReminders(profile: Profile, opts: { proteinNudge: boolean }): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!profile.remindersOn) return;
  if (!(await ensurePermission())) return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      // eslint-disable-next-line import/namespace -- re-exported via export *, verified by tsc
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const channelId = 'reminders';
  const med = profile.medication === 'Other' ? 'your medication' : profile.medication;

  if (profile.frequency === 'weekly') {
    const dayBefore = profile.shotWeekday === 1 ? 7 : profile.shotWeekday - 1;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Shot day tomorrow', body: `Your ${med} dose is due tomorrow.` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: dayBefore, hour: 19, minute: 0, channelId },
    });
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Shot day', body: `Time for your ${med} dose. Log it in Steady.` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: profile.shotWeekday, hour: 9, minute: 0, channelId },
    });
  } else {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Daily dose', body: `Time for your ${med} dose.` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 9, minute: 0, channelId },
    });
  }

  // Weekly weigh-in, Monday morning.
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Weekly weigh-in', body: 'Step on the scale and log your weight.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 2, hour: 8, minute: 0, channelId },
  });

  if (opts.proteinNudge) {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Protein check', body: 'How close are you to your protein goal today?' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 18, minute: 30, channelId },
    });
  }
}
