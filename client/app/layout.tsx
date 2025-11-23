import { ReactNode } from 'react';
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
        <main>{children}</main>
      </body>
    </html>
  );
}
