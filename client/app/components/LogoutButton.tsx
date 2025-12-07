'use client';

import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../utils/api';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logoutUser();
      logout();
      router.push('/login');
    } catch (error: unknown) {
      console.error('Logout error:', error);
      // Still logout locally even if server request fails
      logout();
      router.push('/login');
    }
  };

  return <button onClick={handleLogout}>Logout</button>;
}
