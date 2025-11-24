'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Home, User, LogOut, LogIn, UserPlus } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950 sticky top-0 z-50 backdrop-blur-sm bg-white/80 dark:bg-gray-950/80">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
          <Home className="w-6 h-6" />
          SocialApp
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link href={`/user/${user.id}`} className="text-sm font-medium hover:text-blue-600 transition-colors flex items-center gap-2">
                <User className="w-4 h-4" />
                {user.name}
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <LogIn className="w-4 h-4 mr-2" />
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
