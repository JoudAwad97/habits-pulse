// Sound effects are disabled — expo-audio requires a custom dev build
// and crashes in Expo Go. Haptic feedback (via triggerHaptic) is used instead.

export async function playSound(_type: 'complete' | 'undo'): Promise<void> {
  // no-op in Expo Go
}
