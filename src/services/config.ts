import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

export type Config = { announcement?: string; price?: string; maintenance?: boolean; closed?: boolean; blocked?: string };
export function useConfig() {
  const [c, setC] = useState<Config>({});
  useEffect(() => { if (db) getDoc(doc(db, 'config', 'site')).then((s) => setC((s.data() as Config) ?? {})).catch(() => {}); }, []);
  return c;
}
