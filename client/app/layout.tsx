import { ReactNode } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import './globals.css';

import { SocketProvider } from './context/SocketContext';

export const metadata = {
  title: 'Mersoul - Connect with People',
  description: 'A modern social network built with Neo4j',
};

export default function RootLayout({ children }: { children: ReactNode })  {

  return (
    <html lang="en">
      <body className="bg-gray-50 dark:bg-gray-900 min-h-screen">
        <AuthProvider>
          <SocketProvider>
            <Navbar />
            <main className="container mx-auto px-4 py-8">
              {children}
            </main>
          </SocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
