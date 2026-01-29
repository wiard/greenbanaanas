import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WAR | Greenbanaanas Conflict Tracker',
  description: 'Live conflict dashboard - Track the eternal war between Blobs and Arbs',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-void-black">
        {/* War gradient overlay */}
        <div className="fixed inset-0 bg-war-gradient pointer-events-none z-0" />

        {/* Main content */}
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
