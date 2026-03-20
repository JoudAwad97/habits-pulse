import { useEffect, useState } from 'react';
import { getDatabase } from '@/db/database';
import { runMigrations } from '@/db/migrations';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const db = await getDatabase();
        await runMigrations(db);
        setIsReady(true);
      } catch (e) {
        setError((e as Error).message);
      }
    }
    init();
  }, []);

  return { isReady, error };
}
