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
      <body className="min-h-screen bg-[#F5F6F8] text-[#111827] antialiased selection:bg-[#DBEAFE] selection:text-[#1D4ED8]">
        {children}
      </body>
    </html>
  );
}
