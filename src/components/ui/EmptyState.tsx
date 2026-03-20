import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={{ alignItems: 'center', paddingVertical: 60, paddingHorizontal: 32 }}>
      {/* Illustration placeholder */}
      <View style={{
        width: 120, height: 140,
        borderRadius: 60,
        backgroundColor: colors.surfaceContainer,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
      }}>
        <Text style={{ fontSize: 48 }}>{'\u{1F331}'}</Text>
      </View>

      <Text style={{
        fontFamily: 'Manrope-Bold',
        fontSize: 24,
        color: colors.text,
        textAlign: 'center',
        marginBottom: 12,
      }}>
        {title}
      </Text>

      <Text style={{
        fontFamily: 'Inter',
        fontSize: 15,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
      }}>
        {description}
      </Text>

      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          size="lg"
        />
      )}
    </View>
  );
}
