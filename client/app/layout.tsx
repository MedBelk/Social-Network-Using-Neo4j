import { ReactNode } from 'react';
import { AuthProvider } from './context/AuthContext';
import LogoutButton from './components/LogoutButton';

export default function RootLayout({ children }: { children: ReactNode })  {

  return (
    <html lang="en">
      <body>
        <header>
          <h1>Social Network</h1>
          <nav>
            <a href="/">Home</a>
          </nav>
        </header>
        <main>
            <AuthProvider>
                <nav>
            <LogoutButton />
          </nav>
              {children}</AuthProvider>
          </main>
      </body>
    </html>
  );
}
