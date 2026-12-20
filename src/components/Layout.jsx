import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { ToastProvider } from '../context/ToastContext';

export default function Layout() {
  return (
    <ToastProvider>
      <div className="flex h-screen bg-slate-950 text-slate-200 font-sans">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}