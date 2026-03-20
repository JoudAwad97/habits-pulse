import React from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { YearInReview } from '@/components/yearReview/YearInReview';

export default function YearReviewScreen() {
  const router = useRouter();
  const { year } = useLocalSearchParams<{ year: string }>();
  const reviewYear = year ? parseInt(year, 10) : new Date().getFullYear();

  return (
    <YearInReview
      year={reviewYear}
      onClose={() => router.back()}
    />
  );
}
