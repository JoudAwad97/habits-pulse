import * as StoreReview from 'expo-store-review';
import { useSettingsStore } from '@/stores/settingsStore';
import * as queries from '@/db/queries';

const MAX_LIFETIME_PROMPTS = 3;
const COOLDOWN_DAYS = 90;
const MIN_INSTALL_DAYS = 7;
const MIN_SESSIONS = 10;
const MIN_STREAK_FOR_REVIEW = 30;
const MIN_COMPLETIONS_FOR_REVIEW = 100;

export async function maybePromptReview(currentStreak: number): Promise<void> {
  try {
    const settings = useSettingsStore.getState().settings;
    const updateSetting = useSettingsStore.getState().updateSetting;

    // Check lifetime max
    if (settings.reviewPromptCount >= MAX_LIFETIME_PROMPTS) return;

    // Check minimum sessions
    if (settings.totalSessions < MIN_SESSIONS) return;

    // Check minimum install age
    if (!settings.firstOpenDate) return;
    const installDate = new Date(settings.firstOpenDate);
    const now = new Date();
    const daysSinceInstall = Math.floor((now.getTime() - installDate.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceInstall < MIN_INSTALL_DAYS) return;

    // Check cooldown
    if (settings.lastReviewPrompt) {
      const lastPrompt = new Date(settings.lastReviewPrompt);
      const daysSinceLastPrompt = Math.floor((now.getTime() - lastPrompt.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceLastPrompt < COOLDOWN_DAYS) return;
    }

    // Check trigger: 30-day streak OR 100 total completions
    const totalCompletions = await queries.getTotalCompletionsCount();
    const meetsStreakThreshold = currentStreak >= MIN_STREAK_FOR_REVIEW;
    const meetsCompletionThreshold = totalCompletions >= MIN_COMPLETIONS_FOR_REVIEW;
    if (!meetsStreakThreshold && !meetsCompletionThreshold) return;

    // Check native availability
    const isAvailable = await StoreReview.isAvailableAsync();
    if (!isAvailable) return;

    // Record the prompt
    await updateSetting('lastReviewPrompt', now.toISOString());
    await updateSetting('reviewPromptCount', settings.reviewPromptCount + 1);

    // Request native review
    await StoreReview.requestReview();
  } catch (e) {
    console.error('Review prompt error:', e);
  }
}

export async function incrementSessionCount(): Promise<void> {
  const settings = useSettingsStore.getState().settings;
  const updateSetting = useSettingsStore.getState().updateSetting;

  await updateSetting('totalSessions', settings.totalSessions + 1);

  if (!settings.firstOpenDate) {
    await updateSetting('firstOpenDate', new Date().toISOString());
  }
}
