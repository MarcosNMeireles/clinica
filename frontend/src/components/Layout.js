import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  Users,
  FileText,
  UserCircle,
  Package,
  CalendarDays,
  BarChart3,
  Settings,
  MessageSquare,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { Button } from './ui/button';

const menuItems = [
  { icon: Calendar, label: 'Agendamento', path: '/agendamento', testId: 'menu-agendamento' },
  { icon: Users, label: 'Clientes', path: '/cliente', testId: 'menu-clientes' },
  { icon: FileText, label: 'Ficha Anamnese', path: '/ficha', testId: 'menu-ficha' },
  { icon: UserCircle, label: 'Profissionais', path: '/usuario', testId: 'menu-profissionais' },
  { icon: Package, label: 'Procedimentos', path: '/produto', testId: 'menu-procedimentos' },
  { icon: CalendarDays, label: 'Agendas', path: '/agendas', testId: 'menu-agendas' },
  { icon: BarChart3, label: 'Análises', path: '/analise', testId: 'menu-analise' },
  { icon: Settings, label: 'Configurações', path: '/configuracao', testId: 'menu-configuracao' },
  { icon: MessageSquare, label: 'WhatsApp', path: '/whatsapp_config', testId: 'menu-whatsapp' }
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-border transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold tracking-tight" style={{ color: '#B76E79' }}>
                Clínica Estética
              </h1>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden"
                data-testid="close-sidebar-btn"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      data-testid={item.testId}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                        isActive
                          ? 'sidebar-active text-primary font-medium'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* User Info */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-foreground">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full justify-start gap-2"
              data-testid="logout-btn"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white/70 backdrop-blur-xl border-b border-border px-6 py-4 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
              data-testid="open-sidebar-btn"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h2 className="text-lg font-medium text-foreground">
              {menuItems.find((item) => item.path === location.pathname)?.label || 'Dashboard'}
            </h2>
            <div className="w-10 lg:hidden" />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}