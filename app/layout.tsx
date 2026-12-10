import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Finora — A Bank Statement That Talks Back',
  description: 'AI-Powered Personal Finance Operating System for Indian Users. Intelligent tracking, ML expense predictions, and conversational finance.',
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
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=Red+Hat+Mono:wght@400;500;600;700&family=Red+Hat+Text:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F3F6F1] text-[#29352D] font-sans antialiased selection:bg-[#DCE5D9] selection:text-[#29352D]">
        {children}
      </body>
    </html>
  );
}
