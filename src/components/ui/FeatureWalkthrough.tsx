import React, { useState } from 'react';
import { View, Text, Pressable, Dimensions, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut, FadeInDown } from 'react-native-reanimated';
import { triggerHaptic } from '@/utils/haptics';
import { COLORS } from '@/utils/constants';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Step {
  title: string;
  description: string;
  emoji: string;
  position: 'top' | 'center' | 'bottom';
}

const STEPS: Step[] = [
  {
    title: 'Your streak',
    description: 'This counts how many days in a row you\'ve completed all your habits. Don\'t break the chain!',
    emoji: '\uD83D\uDD25',
    position: 'top',
  },
  {
    title: 'Daily progress',
    description: 'See how many habits you\'ve completed today at a glance. The ring fills up as you check things off.',
    emoji: '\uD83C\uDFAF',
    position: 'center',
  },
  {
    title: 'Tap to complete',
    description: 'Tap the circle next to any habit to mark it done. Long-press to reorder your list.',
    emoji: '\u2705',
    position: 'center',
  },
  {
    title: 'Add new habits',
    description: 'Tap the + button anytime to create a custom habit with your own emoji, color, and schedule.',
    emoji: '\u2795',
    position: 'bottom',
  },
  {
    title: 'Explore more',
    description: 'Use the Calendar tab to see your history and the Stats tab for insights. You\'re all set!',
    emoji: '\uD83D\uDE80',
    position: 'center',
  },
];

interface Props {
  onComplete: () => void;
}

export function FeatureWalkthrough({ onComplete }: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const step = STEPS[currentStep];

  const handleNext = () => {
    triggerHaptic('light');
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    triggerHaptic('light');
    onComplete();
  };

  const topOffset = step.position === 'top' ? 200 : step.position === 'bottom' ? SCREEN_HEIGHT - 360 : (SCREEN_HEIGHT / 2) - 120;

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      style={styles.overlay}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={handleNext} />

      <Animated.View
        key={currentStep}
        entering={FadeInDown.duration(300).springify()}
        style={[styles.card, { top: topOffset }]}
      >
        <Text style={styles.emoji}>{step.emoji}</Text>
        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.description}>{step.description}</Text>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === currentStep && styles.dotActive,
                ]}
              />
            ))}
          </View>

          <View style={styles.actions}>
            {currentStep < STEPS.length - 1 && (
              <Pressable onPress={handleSkip} hitSlop={12}>
                <Text style={styles.skipText}>Skip</Text>
              </Pressable>
            )}
            <Pressable onPress={handleNext} style={styles.nextButton}>
              <Text style={styles.nextText}>
                {currentStep === STEPS.length - 1 ? 'Let\'s go!' : 'Next'}
              </Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 100,
  },
  card: {
    position: 'absolute',
    left: 32,
    right: 32,
    backgroundColor: '#1E1B2E',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.3)',
  },
  emoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  title: {
    fontFamily: 'Manrope-Bold',
    fontSize: 22,
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Inter',
    fontSize: 15,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  footer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.primary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  skipText: {
    fontFamily: 'Inter',
    fontSize: 14,
    color: '#6B7280',
  },
  nextButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  nextText: {
    fontFamily: 'Manrope-SemiBold',
    fontSize: 15,
    color: '#FFFFFF',
  },
});
