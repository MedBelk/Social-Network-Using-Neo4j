'use client';

import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:4000/auth/logout');
      logout();
      router.push('/login');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        alert(
          "Login failed: " + (error.response?.data?.error || error.message)
        );
      } else if (error instanceof Error) {
        alert("Login failed: " + error.message);
      } else {
        alert("Login failed: Unknown error");
      }
    }
  };

  return <button onClick={handleLogout}>Logout</button>;
}
