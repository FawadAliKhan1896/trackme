import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import { ToastProvider } from '@/components/ui/Toast';

export const metadata = {
  title: 'TrackMe — Personal Productivity Tracker',
  description: 'Track your daily tasks, goals, milestones, and achievements. A premium personal productivity system with time tracking, weekly planning, and gamification.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <ToastProvider>
          <div className="app-layout">
            <Sidebar />
            <TopBar />
            <main className="main-content">
              {children}
            </main>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
