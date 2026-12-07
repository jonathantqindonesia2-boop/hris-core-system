import './globals.css';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import InteractiveBackground from '../components/InteractiveBackground';

export const metadata = {
  title: 'HRIS Enterprise - Human Resource Management System',
  description:
    'Enterprise HRIS with Employee Management, Attendance Geofencing, Payroll, ATS, Performance, Org Chart, Man Power Ratio, Training & E-Learning Center.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-transparent antialiased relative">
        <InteractiveBackground />
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 md:ml-64 p-6 md:p-8 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
