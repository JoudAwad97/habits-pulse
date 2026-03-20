import React, { forwardRef } from 'react';
import { View, Text } from 'react-native';
import { MiniHeatmap } from './MiniHeatmap';
import type { HabitColor } from '@/types';

export type CardTemplate = 'clean' | 'dark' | 'gradient' | 'minimal';
export type CardFormat = 'square' | 'portrait' | 'story';

interface StreakCardProps {
  template: CardTemplate;
  habitName: string;
  habitEmoji: string;
  habitColor: HabitColor;
  streakCount: number;
  milestoneName?: string;
  startDate?: string;
  heatmapData?: boolean[];
}

const FORMAT_DIMENSIONS: Record<CardFormat, { width: number; height: number }> = {
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
};

// Render at a smaller scale for preview, capture at full res
const PREVIEW_SCALE = 0.28;

function darkenColor(hex: string, amount: number): string {
  const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - amount);
  const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - amount);
  const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - amount);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function hexWithOpacity(hex: string, opacity: number): string {
  const alpha = Math.round(opacity * 255).toString(16).padStart(2, '0');
  return hex + alpha;
}

export const StreakCard = forwardRef<View, StreakCardProps & { format?: CardFormat; scale?: number }>(
  function StreakCard(
    {
      template,
      habitName,
      habitEmoji,
      habitColor,
      streakCount,
      milestoneName,
      startDate,
      heatmapData,
      format = 'portrait',
      scale = PREVIEW_SCALE,
    },
    ref
  ) {
    const dim = FORMAT_DIMENSIONS[format];
    const w = dim.width * scale;
    const h = dim.height * scale;
    const pad = 40 * scale;
    const padH = 32 * scale;

    switch (template) {
      case 'clean':
        return (
          <View
            ref={ref}
            style={{
              width: w,
              height: h,
              backgroundColor: '#FFFFFF',
              borderRadius: 24 * scale,
              padding: pad,
              paddingHorizontal: padH,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <Text style={{ fontSize: 64 * scale }}>{habitEmoji}</Text>
            <Text
              style={{
                fontFamily: 'Manrope-SemiBold',
                fontSize: 24 * scale,
                color: '#1A1A2E',
                marginTop: 16 * scale,
                textAlign: 'center',
              }}
            >
              {habitName}
            </Text>
            <Text
              style={{
                fontFamily: 'Manrope-Bold',
                fontSize: 72 * scale,
                color: habitColor,
                fontVariant: ['tabular-nums'],
                marginTop: 24 * scale,
              }}
            >
              {streakCount}
            </Text>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 20 * scale,
                color: '#6B7280',
                marginTop: 4 * scale,
              }}
            >
              days
            </Text>
            {milestoneName && (
              <View
                style={{
                  marginTop: 16 * scale,
                  backgroundColor: hexWithOpacity(habitColor, 0.15),
                  paddingHorizontal: 16 * scale,
                  paddingVertical: 8 * scale,
                  borderRadius: 20 * scale,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'Inter',
                    fontSize: 16 * scale,
                    color: habitColor,
                  }}
                >
                  {milestoneName}
                </Text>
              </View>
            )}
            {heatmapData && (
              <View style={{ marginTop: 24 * scale }}>
                <MiniHeatmap
                  data={heatmapData}
                  activeColor={habitColor}
                  emptyColor="#E5E7EB"
                  squareSize={10 * scale}
                  gap={3 * scale}
                />
              </View>
            )}
            <View
              style={{
                width: '100%',
                height: 1,
                backgroundColor: '#E5E7EB',
                marginTop: 32 * scale,
              }}
            />
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 14 * scale,
                color: '#9CA3AF',
                marginTop: 16 * scale,
              }}
            >
              Tracked with Pulse
            </Text>
          </View>
        );

      case 'dark':
        return (
          <View
            ref={ref}
            style={{
              width: w,
              height: h,
              backgroundColor: '#0F0F0F',
              borderRadius: 24 * scale,
              padding: pad,
              paddingHorizontal: padH,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <Text style={{ fontSize: 64 * scale }}>{habitEmoji}</Text>
            <Text
              style={{
                fontFamily: 'Manrope-SemiBold',
                fontSize: 24 * scale,
                color: '#F5F5F5',
                marginTop: 16 * scale,
                textAlign: 'center',
              }}
            >
              {habitName}
            </Text>
            <Text
              style={{
                fontFamily: 'Manrope-Bold',
                fontSize: 72 * scale,
                color: habitColor,
                fontVariant: ['tabular-nums'],
                marginTop: 24 * scale,
                textShadowColor: hexWithOpacity(habitColor, 0.25),
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 20 * scale,
              }}
            >
              {streakCount}
            </Text>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 20 * scale,
                color: '#9CA3AF',
                marginTop: 4 * scale,
              }}
            >
              days strong
            </Text>
            {milestoneName && (
              <View
                style={{
                  marginTop: 16 * scale,
                  backgroundColor: hexWithOpacity(habitColor, 0.25),
                  paddingHorizontal: 16 * scale,
                  paddingVertical: 8 * scale,
                  borderRadius: 20 * scale,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'Inter',
                    fontSize: 16 * scale,
                    color: '#FFFFFF',
                  }}
                >
                  {milestoneName}
                </Text>
              </View>
            )}
            {heatmapData && (
              <View style={{ marginTop: 24 * scale }}>
                <MiniHeatmap
                  data={heatmapData}
                  activeColor={habitColor}
                  emptyColor="#2D2D2D"
                  squareSize={10 * scale}
                  gap={3 * scale}
                />
              </View>
            )}
            <View
              style={{
                width: '100%',
                height: 1,
                backgroundColor: '#2D2D2D',
                marginTop: 32 * scale,
              }}
            />
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 14 * scale,
                color: '#6B7280',
                marginTop: 16 * scale,
              }}
            >
              Tracked with Pulse
            </Text>
          </View>
        );

      case 'gradient':
        return (
          <View
            ref={ref}
            style={{
              width: w,
              height: h,
              backgroundColor: habitColor,
              borderRadius: 24 * scale,
              padding: pad,
              paddingHorizontal: padH,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {/* Gradient overlay approximation using two views */}
            <View
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '50%',
                backgroundColor: darkenColor(habitColor, 40),
                opacity: 0.6,
              }}
            />
            <Text style={{ fontSize: 64 * scale }}>{habitEmoji}</Text>
            <Text
              style={{
                fontFamily: 'Manrope-SemiBold',
                fontSize: 24 * scale,
                color: '#FFFFFF',
                marginTop: 16 * scale,
                textAlign: 'center',
              }}
            >
              {habitName}
            </Text>
            <Text
              style={{
                fontFamily: 'Manrope-Bold',
                fontSize: 72 * scale,
                color: '#FFFFFF',
                fontVariant: ['tabular-nums'],
                marginTop: 24 * scale,
              }}
            >
              {streakCount}
            </Text>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 20 * scale,
                color: 'rgba(255,255,255,0.8)',
                marginTop: 4 * scale,
              }}
            >
              DAYS
            </Text>
            {milestoneName && (
              <>
                <View
                  style={{
                    width: '60%',
                    height: 1,
                    backgroundColor: 'rgba(255,255,255,0.3)',
                    marginTop: 20 * scale,
                  }}
                />
                <Text
                  style={{
                    fontFamily: 'Inter',
                    fontSize: 18 * scale,
                    color: 'rgba(255,255,255,0.8)',
                    marginTop: 12 * scale,
                  }}
                >
                  {milestoneName}
                </Text>
              </>
            )}
            {startDate && (
              <Text
                style={{
                  fontFamily: 'Inter',
                  fontSize: 16 * scale,
                  color: 'rgba(255,255,255,0.6)',
                  marginTop: 16 * scale,
                }}
              >
                Started {startDate}
              </Text>
            )}
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 14 * scale,
                color: 'rgba(255,255,255,0.5)',
                marginTop: 'auto',
                paddingTop: 24 * scale,
              }}
            >
              Tracked with Pulse
            </Text>
          </View>
        );

      case 'minimal':
        return (
          <View
            ref={ref}
            style={{
              width: w,
              height: h,
              backgroundColor: hexWithOpacity(habitColor, 0.08),
              borderRadius: 24 * scale,
              padding: pad,
              paddingHorizontal: padH,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <Text
              style={{
                fontFamily: 'Manrope-Bold',
                fontSize: 96 * scale,
                color: habitColor,
                fontVariant: ['tabular-nums'],
              }}
            >
              {streakCount}
            </Text>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 24 * scale,
                color: hexWithOpacity(habitColor, 0.6),
                marginTop: 4 * scale,
              }}
            >
              days
            </Text>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 18 * scale,
                color: hexWithOpacity(habitColor, 0.8),
                marginTop: 32 * scale,
              }}
            >
              {habitName} {habitEmoji}
            </Text>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 14 * scale,
                color: hexWithOpacity(habitColor, 0.4),
                marginTop: 'auto',
                paddingTop: 24 * scale,
              }}
            >
              {'\u2014\u2014'} Tracked with Pulse {'\u2014\u2014'}
            </Text>
          </View>
        );
    }
  }
);
