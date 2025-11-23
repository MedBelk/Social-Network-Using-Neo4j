'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:4000/auth/login', { email, password });
      login(res.data.userId, res.data.name);
      alert('Login successful');
      router.push(`/user/${res.data.userId}`);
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

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit">Login</button>
    </form>
  );
}
