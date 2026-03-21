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

const PREVIEW_WIDTH = 340;
const FORMAT_RATIOS: Record<CardFormat, number> = {
  square: 1,
  portrait: 1350 / 1080,
  story: 1920 / 1080,
};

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

function DecorativeRings({ color, size }: { color: string; size: number }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      {[0, 1, 2].map(i => {
        const d = size + i * (size * 0.55);
        return (
          <View key={i} style={{
            position: 'absolute', width: d, height: d, borderRadius: d / 2,
            borderWidth: Math.max(1.2 - i * 0.3, 0.5),
            borderColor: hexWithOpacity(color, 0.15 - i * 0.04),
          }} />
        );
      })}
    </View>
  );
}

export const StreakCard = forwardRef<View, StreakCardProps & { format?: CardFormat; scale?: number }>(
  function StreakCard(
    { template, habitName, habitEmoji, habitColor, streakCount,
      milestoneName, startDate, heatmapData,
      format = 'portrait', scale },
    ref
  ) {
    const w = PREVIEW_WIDTH;
    const h = w * FORMAT_RATIOS[format];

    // All sizes proportional to card height so content fills properly
    const u = h / 100; // 1 unit = 1% of card height
    const isCompact = format === 'square'; // square is tightest
    const pad = Math.round(u * (isCompact ? 3.5 : 4.5));

    // Heatmap squares scale with card height to prevent overflow
    const heatmapRows = 7;
    const heatmapGap = isCompact ? 2 : 3;
    // Calculate max heatmap height as % of card
    const maxHeatmapH = h * (isCompact ? 0.32 : 0.28);
    const heatmapSquare = Math.floor((maxHeatmapH - (heatmapRows - 1) * heatmapGap) / heatmapRows);

    // Proportional sizes
    const emojiCircle = Math.round(u * (isCompact ? 10 : 12));
    const emojiFont = Math.round(u * (isCompact ? 6 : 7));
    const nameFont = Math.max(13, Math.round(u * 3.5));
    const streakFont = Math.max(24, Math.round(u * (isCompact ? 8 : 10)));
    const streakLine = Math.round(streakFont * 1.15);
    const labelFont = Math.max(9, Math.round(u * 2.5));
    const smallFont = Math.max(9, Math.round(u * 2.3));
    const gap = Math.round(u * 1.5); // standard gap between sections

    function HeatmapBlock({ activeColor, emptyColor, labelColor }: {
      activeColor: string; emptyColor: string; labelColor: string;
    }) {
      if (!heatmapData) return null;
      return (
        <View style={{ marginTop: gap, alignItems: 'center', width: '100%' }}>
          <Text style={{
            fontFamily: 'Inter', fontSize: labelFont, color: labelColor,
            textTransform: 'uppercase', letterSpacing: 1,
            marginBottom: Math.round(gap * 0.6), textAlign: 'center',
          }}>
            Last 12 weeks
          </Text>
          <MiniHeatmap data={heatmapData} activeColor={activeColor}
            emptyColor={emptyColor} squareSize={heatmapSquare} gap={heatmapGap} />
        </View>
      );
    }

    function Brand({ color, lineColor }: { color: string; lineColor: string }) {
      return (
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 30, height: 1, backgroundColor: lineColor, marginBottom: Math.round(gap * 0.6) }} />
          <Text style={{ fontFamily: 'Inter', fontSize: smallFont, color }}>Tracked with Habits Pulse</Text>
        </View>
      );
    }

    function StreakPill({ color, bgColor, textColor }: { color: string; bgColor: string; textColor: string }) {
      return (
        <View style={{
          backgroundColor: bgColor, borderRadius: 14,
          paddingHorizontal: Math.round(u * 5), paddingVertical: Math.round(u * (isCompact ? 1.5 : 2.5)),
          alignItems: 'center', minWidth: Math.round(w * 0.35),
        }}>
          <Text style={{
            fontFamily: 'Manrope-Bold', fontSize: streakFont,
            color, fontVariant: ['tabular-nums'], lineHeight: streakLine,
          }}>
            {streakCount}
          </Text>
          <Text style={{
            fontFamily: 'Inter-SemiBold', fontSize: labelFont,
            color: textColor, letterSpacing: 1.5,
            textTransform: 'uppercase', marginTop: 2,
          }}>
            day streak
          </Text>
        </View>
      );
    }

    const baseCard = {
      width: w, height: h, borderRadius: 16,
      paddingHorizontal: pad, paddingVertical: Math.round(pad * 1.2),
      alignItems: 'center' as const,
      overflow: 'hidden' as const,
    };

    switch (template) {
      case 'clean':
        return (
          <View ref={ref} style={{ ...baseCard, backgroundColor: '#FFFFFF', justifyContent: 'space-evenly' }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ alignItems: 'center', justifyContent: 'center', marginBottom: gap }}>
                <DecorativeRings color={habitColor} size={emojiCircle} />
                <View style={{
                  width: emojiCircle, height: emojiCircle, borderRadius: emojiCircle / 2,
                  backgroundColor: hexWithOpacity(habitColor, 0.1),
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ fontSize: emojiFont }}>{habitEmoji}</Text>
                </View>
              </View>
              <Text style={{
                fontFamily: 'Manrope-SemiBold', fontSize: nameFont,
                color: '#1A1A2E', textAlign: 'center',
              }}>
                {habitName}
              </Text>
            </View>

            <StreakPill color={habitColor} bgColor={hexWithOpacity(habitColor, 0.08)} textColor="#6B7280" />

            {milestoneName && (
              <View style={{
                backgroundColor: hexWithOpacity(habitColor, 0.12),
                paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10,
              }}>
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: labelFont, color: habitColor }}>
                  {milestoneName}
                </Text>
              </View>
            )}

            <View style={{ alignItems: 'center' }}>
              <HeatmapBlock activeColor={habitColor} emptyColor="#EEEEF0" labelColor="#9CA3AF" />
              {startDate && (
                <Text style={{ fontFamily: 'Inter', fontSize: smallFont, color: '#B0B0B0', marginTop: gap }}>
                  Started {startDate}
                </Text>
              )}
            </View>

            <Brand color="#B0B0B0" lineColor="#E5E7EB" />
          </View>
        );

      case 'dark':
        return (
          <View ref={ref} style={{ ...baseCard, backgroundColor: '#0F0F0F', justifyContent: 'space-evenly' }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ alignItems: 'center', justifyContent: 'center', marginBottom: gap }}>
                <View style={{
                  position: 'absolute', width: emojiCircle * 1.4, height: emojiCircle * 1.4,
                  borderRadius: emojiCircle * 0.7,
                  backgroundColor: hexWithOpacity(habitColor, 0.12),
                }} />
                <DecorativeRings color={habitColor} size={emojiCircle} />
                <View style={{
                  width: emojiCircle, height: emojiCircle, borderRadius: emojiCircle / 2,
                  backgroundColor: hexWithOpacity(habitColor, 0.2),
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ fontSize: emojiFont }}>{habitEmoji}</Text>
                </View>
              </View>
              <Text style={{
                fontFamily: 'Manrope-SemiBold', fontSize: nameFont,
                color: '#F5F5F5', textAlign: 'center',
              }}>
                {habitName}
              </Text>
            </View>

            <StreakPill color={habitColor} bgColor={hexWithOpacity(habitColor, 0.15)} textColor="#9CA3AF" />

            {milestoneName && (
              <View style={{
                backgroundColor: hexWithOpacity(habitColor, 0.2),
                paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10,
              }}>
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: labelFont, color: '#FFFFFF' }}>
                  {milestoneName}
                </Text>
              </View>
            )}

            <View style={{ alignItems: 'center' }}>
              <HeatmapBlock activeColor={habitColor} emptyColor="#1F1F1F" labelColor="#6B7280" />
              {startDate && (
                <Text style={{ fontFamily: 'Inter', fontSize: smallFont, color: '#555', marginTop: gap }}>
                  Started {startDate}
                </Text>
              )}
            </View>

            <Brand color="#555" lineColor="#2D2D2D" />
          </View>
        );

      case 'gradient':
        return (
          <View ref={ref} style={{ ...baseCard, backgroundColor: habitColor, justifyContent: 'space-evenly' }}>
            <View style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              height: '55%', backgroundColor: darkenColor(habitColor, 50), opacity: 0.5,
            }} />
            <View style={{
              position: 'absolute', top: -20, right: -20,
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: 'rgba(255,255,255,0.08)',
            }} />
            <View style={{
              position: 'absolute', bottom: -30, left: -30,
              width: 100, height: 100, borderRadius: 50,
              backgroundColor: 'rgba(255,255,255,0.05)',
            }} />

            <View style={{ alignItems: 'center' }}>
              <View style={{ alignItems: 'center', justifyContent: 'center', marginBottom: gap }}>
                <DecorativeRings color="#FFFFFF" size={emojiCircle} />
                <View style={{
                  width: emojiCircle, height: emojiCircle, borderRadius: emojiCircle / 2,
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ fontSize: emojiFont }}>{habitEmoji}</Text>
                </View>
              </View>
              <Text style={{
                fontFamily: 'Manrope-SemiBold', fontSize: nameFont,
                color: '#FFFFFF', textAlign: 'center',
              }}>
                {habitName}
              </Text>
            </View>

            <StreakPill color="#FFFFFF" bgColor="rgba(255,255,255,0.15)" textColor="rgba(255,255,255,0.85)" />

            {milestoneName && (
              <View style={{
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
                paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10,
              }}>
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: labelFont, color: 'rgba(255,255,255,0.9)' }}>
                  {milestoneName}
                </Text>
              </View>
            )}

            <View style={{ alignItems: 'center' }}>
              {startDate && (
                <Text style={{ fontFamily: 'Inter-Medium', fontSize: smallFont, color: 'rgba(255,255,255,0.8)', marginBottom: gap }}>
                  Started {startDate}
                </Text>
              )}
              {heatmapData && (
                <View style={{ alignItems: 'center', width: '100%' }}>
                  <Text style={{
                    fontFamily: 'Inter-Medium', fontSize: labelFont, color: 'rgba(255,255,255,0.75)',
                    textTransform: 'uppercase', letterSpacing: 1,
                    marginBottom: Math.round(gap * 0.6), textAlign: 'center',
                  }}>
                    Last 12 weeks
                  </Text>
                  <MiniHeatmap data={heatmapData} activeColor="rgba(255,255,255,0.85)"
                    emptyColor="rgba(255,255,255,0.2)" squareSize={heatmapSquare} gap={heatmapGap} />
                </View>
              )}
            </View>

            <Brand color="rgba(255,255,255,0.7)" lineColor="rgba(255,255,255,0.3)" />
          </View>
        );

      case 'minimal':
        return (
          <View ref={ref} style={{ ...baseCard, backgroundColor: hexWithOpacity(habitColor, 0.06), justifyContent: 'space-evenly' }}>
            <View style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <View style={{
                width: Math.round(h * 0.35), height: Math.round(h * 0.35),
                borderRadius: Math.round(h * 0.175),
                borderWidth: 1, borderColor: hexWithOpacity(habitColor, 0.08),
              }} />
            </View>

            <Text style={{ fontSize: emojiFont }}>{habitEmoji}</Text>

            <View style={{ alignItems: 'center' }}>
              <Text style={{
                fontFamily: 'Manrope-Bold', fontSize: Math.max(36, Math.round(u * 13)),
                color: habitColor, fontVariant: ['tabular-nums'],
                lineHeight: Math.max(40, Math.round(u * 14.5)),
              }}>
                {streakCount}
              </Text>
              <Text style={{
                fontFamily: 'Inter-Medium', fontSize: labelFont,
                color: hexWithOpacity(habitColor, 0.5),
                letterSpacing: 2.5, textTransform: 'uppercase', marginTop: 2,
              }}>
                days
              </Text>
            </View>

            <View style={{ alignItems: 'center' }}>
              <View style={{
                width: 30, height: 2, backgroundColor: hexWithOpacity(habitColor, 0.2),
                marginBottom: gap, borderRadius: 1,
              }} />
              <Text style={{
                fontFamily: 'Inter-Medium', fontSize: nameFont,
                color: hexWithOpacity(habitColor, 0.7),
              }}>
                {habitName}
              </Text>
            </View>

            {heatmapData && (
              <View style={{ alignItems: 'center' }}>
                <MiniHeatmap data={heatmapData}
                  activeColor={hexWithOpacity(habitColor, 0.6)}
                  emptyColor={hexWithOpacity(habitColor, 0.1)}
                  squareSize={heatmapSquare} gap={heatmapGap} />
              </View>
            )}

            <Brand color={hexWithOpacity(habitColor, 0.35)} lineColor={hexWithOpacity(habitColor, 0.15)} />
          </View>
        );
    }
  }
);
