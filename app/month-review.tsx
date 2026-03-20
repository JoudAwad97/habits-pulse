import React from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MonthInReview } from '@/components/monthReview/MonthInReview';

export default function MonthReviewScreen() {
  const router = useRouter();
  const { year, month } = useLocalSearchParams<{ year: string; month: string }>();
  const reviewYear = year ? parseInt(year, 10) : new Date().getFullYear();
  const reviewMonth = month ? parseInt(month, 10) : new Date().getMonth();

  return (
    <MonthInReview
      year={reviewYear}
      month={reviewMonth}
      onClose={() => router.back()}
    />
  );
}
