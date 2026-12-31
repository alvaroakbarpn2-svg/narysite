import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../services/firebase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!auth);
  useEffect(() => (auth ? onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); }) : undefined), []);
  return { user, loading };
}
