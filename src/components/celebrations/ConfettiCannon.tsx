import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ConfettiParticleProps {
  index: number;
  color: string;
  startDelay: number;
}

function ConfettiParticle({ index, color, startDelay }: ConfettiParticleProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0);

  const startX = Math.random() * SCREEN_WIDTH;
  const startY = -20;
  const endX = startX + (Math.random() - 0.5) * 200;
  const endY = SCREEN_HEIGHT + 50;
  const rotateEnd = Math.random() * 720 - 360;
  const isRect = index % 3 !== 0;
  const size = 4 + Math.random() * 6;

  useEffect(() => {
    scale.value = withDelay(startDelay, withTiming(1, { duration: 100 }));
    translateX.value = withDelay(
      startDelay,
      withTiming(endX - startX, {
        duration: 2500 + Math.random() * 1000,
        easing: Easing.out(Easing.quad),
      })
    );
    translateY.value = withDelay(
      startDelay,
      withTiming(endY - startY, {
        duration: 2000 + Math.random() * 1500,
        easing: Easing.in(Easing.quad),
      })
    );
    rotate.value = withDelay(
      startDelay,
      withTiming(rotateEnd, {
        duration: 2500 + Math.random() * 1000,
        easing: Easing.linear,
      })
    );
    opacity.value = withDelay(
      startDelay + 1800,
      withTiming(0, { duration: 700 })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: startX,
          top: startY,
          width: isRect ? size * 0.5 : size,
          height: isRect ? size : size,
          borderRadius: isRect ? 1 : size / 2,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

interface ConfettiCannonProps {
  count: number;
  colors: string[];
  onComplete?: () => void;
}

export function ConfettiCannon({ count, colors, onComplete }: ConfettiCannonProps) {
  useEffect(() => {
    if (onComplete) {
      const timer = setTimeout(onComplete, 3500);
      return () => clearTimeout(timer);
    }
  }, [onComplete]);

  const particles = Array.from({ length: count }, (_, i) => ({
    index: i,
    color: colors[i % colors.length],
    startDelay: Math.random() * 400,
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p) => (
        <ConfettiParticle key={p.index} {...p} />
      ))}
    </View>
  );
}
