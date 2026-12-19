import React from 'react';
import {
  BookOpen,
  Home,
  LogOut,
  Menu,
  Moon,
  Palette,
  Settings,
  ShieldCheck,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { RouteId, Session, UIPrefs } from '../types';
import { MODULES } from '../config/modules';
import { ModuleIcon } from './ModuleIcon';

interface NavigationProps {
  current: RouteId;
  ui: UIPrefs;
  session: Session;
  deptName: string;
  onNavigate: (id: RouteId) => void;
  onOpenTheme: () => void;
  onCycleMode: () => void;
  onLogout: () => void;
}

export function Navigation({
  current,
  ui,
  session,
  deptName,
  onNavigate,
  onOpenTheme,
  onCycleMode,
  onLogout,
}: NavigationProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isDarkSidebar = ui.sidebarStyle === 'accent' || ui.sidebarStyle === 'dark';

  const sidebarBgStyle: React.CSSProperties =
    ui.sidebarStyle === 'accent'
      ? {
          background:
            'linear-gradient(170deg, var(--ac) 0%, color-mix(in srgb, var(--ac) 48%, #0a101c) 100%)',
          color: '#ffffff',
        }
      : ui.sidebarStyle === 'dark'
      ? {
          backgroundColor: '#0f1623',
          color: '#e6ebf2',
          borderRight: '1px solid #1f2a3d',
        }
      : {
          backgroundColor: 'var(--surface)',
          color: 'var(--tx)',
          borderRight: '1px solid var(--bd)',
        };

  const navItemClass = (active: boolean) => {
    const base =
      'w-full flex items-center gap-2.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap';
    if (isDarkSidebar) {
      return `${base} ${
        active
          ? 'bg-white/20 text-white font-semibold'
          : 'text-white/80 hover:bg-white/10 hover:text-white'
      }`;
    }
    return `${base} ${active ? 'font-semibold' : 'hover:opacity-100'}`;
  };

  const navItemStyle = (active: boolean): React.CSSProperties => {
    if (isDarkSidebar) return {};
    return {
      backgroundColor: active ? 'var(--ac-soft)' : 'transparent',
      color: active ? 'var(--ac)' : 'var(--tx-2)',
    };
  };

  const groupedModules = React.useMemo(() => {
    const groups: { name: string; items: typeof MODULES }[] = [];
    for (const m of MODULES) {
      const existing = groups.find((g) => g.name === m.g);
      if (existing) existing.items.push(m);
      else groups.push({ name: m.g, items: [m] });
    }
    return groups;
  }, []);

  const handleNav = (id: RouteId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const roleLabel = session.role === 'leader' ? 'Tổ trưởng CM' : 'Thành viên';

  const ModeIcon = ui.mode === 'light' ? Sun : ui.mode === 'dark' ? Moon : Palette;

  /* ---------- TOPBAR LAYOUT ---------- */
  if (ui.layout === 'topbar') {
    return (
      <header
        className="w-full shrink-0 sticky top-0 z-30"
        style={{
          backgroundColor: 'var(--surface)',
          borderBottom: '1px solid var(--bd)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 font-bold text-sm tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
              style={{ color: 'var(--tx)' }}
            >
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--ac)', color: 'var(--ac-tx)' }}
              >
                <BookOpen className="w-4 h-4" />
              </span>
              <span>Quản lý Chuyên môn</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden sm:flex items-center gap-2 text-xs pr-2 mr-1"
              style={{ borderRight: '1px solid var(--bd)', color: 'var(--mut)' }}
            >
              <span className="font-semibold" style={{ color: 'var(--tx)' }}>
                {session.name}
              </span>
              <span>·</span>
              <span>{roleLabel}</span>
            </div>
            <button
              type="button"
              onClick={onCycleMode}
              className="p-2 rounded-lg cursor-pointer transition-colors"
              style={{ color: 'var(--tx-2)', border: '1px solid var(--bd)' }}
              title="Đổi chế độ sáng / tối"
              aria-label="Đổi chế độ sáng tối"
            >
              <ModeIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
              style={{ color: 'var(--tx-2)', border: '1px solid var(--bd)' }}
            >
              <Palette className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Giao diện</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
              style={{ color: 'var(--er)', border: '1px solid var(--bd)' }}
              title="Đăng xuất / Đổi vai trò"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đổi vai trò</span>
            </button>
          </div>
        </div>

        {/* Sub-nav strip */}
        <div
          className="overflow-x-auto"
          style={{ borderTop: '1px solid var(--bd)', backgroundColor: 'var(--surface)' }}
        >
          <div className="max-w-[1320px] mx-auto px-4 lg:px-6 flex items-center gap-1 py-1.5">
            {[
              { id: 'home', label: 'Tổng quan', icon: <Home className="w-3.5 h-3.5" /> },
              { id: 'info', label: 'Thông tin tổ', icon: <Settings className="w-3.5 h-3.5" /> },
              ...MODULES.map((m) => ({
                id: m.id,
                label: m.shortT,
                icon: <ModuleIcon iconKey={m.iconKey} className="w-3.5 h-3.5" />,
              })),
            ].map((item) => {
              const active = current === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--ac-soft)' : 'transparent',
                    color: active ? 'var(--ac)' : 'var(--tx-2)',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>
    );
  }

  /* ---------- COMPACT / FULL SIDEBAR ---------- */
  const isCompact = ui.layout === 'compact';

  const sidebarContent = (forceExpanded = false) => {
    const compact = isCompact && !forceExpanded;
    return (
      <div className="flex flex-col h-full p-3" style={sidebarBgStyle}>
        {/* Brand */}
        <div
          className={`flex items-center ${
            compact ? 'justify-center px-0' : 'justify-between px-2'
          } pt-1 pb-4`}
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 cursor-pointer min-w-0"
            title="Quản lý Chuyên môn"
          >
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={
                isDarkSidebar
                  ? { backgroundColor: 'rgba(255,255,255,0.18)', color: '#fff' }
                  : { backgroundColor: 'var(--ac)', color: 'var(--ac-tx)' }
              }
            >
              <BookOpen className="w-4 h-4" />
            </span>
            {!compact && (
              <div className="text-left min-w-0">
                <div className="font-bold text-sm leading-tight truncate">
                  Quản lý Chuyên môn
                </div>
                {deptName && (
                  <div
                    className="text-[11px] truncate mt-0.5"
                    style={{ opacity: isDarkSidebar ? 0.72 : 1, color: isDarkSidebar ? '#fff' : 'var(--mut)' }}
                  >
                    Tổ {deptName}
                  </div>
                )}
              </div>
            )}
          </button>
          {forceExpanded && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg cursor-pointer lg:hidden"
              aria-label="Đóng menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto space-y-0.5 pr-0.5">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`${navItemClass(current === 'home')} ${
              compact ? 'justify-center px-2 py-2.5' : 'px-3 py-2'
            }`}
            style={navItemStyle(current === 'home')}
            title="Tổng quan"
          >
            <Home className="w-4 h-4 shrink-0" />
            {!compact && <span>Tổng quan</span>}
          </button>
          <button
            type="button"
            onClick={() => handleNav('info')}
            className={`${navItemClass(current === 'info')} ${
              compact ? 'justify-center px-2 py-2.5' : 'px-3 py-2'
            }`}
            style={navItemStyle(current === 'info')}
            title="Thông tin tổ"
          >
            <Settings className="w-4 h-4 shrink-0" />
            {!compact && <span>Thông tin tổ</span>}
          </button>

          {groupedModules.map((group) => (
            <div key={group.name} className="pt-3">
              {!compact && (
                <div
                  className="px-3 pb-1.5 text-[11px] font-semibold tracking-wide"
                  style={{
                    color: isDarkSidebar ? 'rgba(255,255,255,0.58)' : 'var(--mut)',
                  }}
                >
                  {group.name}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleNav(m.id)}
                    className={`${navItemClass(current === m.id)} ${
                      compact ? 'justify-center px-2 py-2.5' : 'px-3 py-2'
                    }`}
                    style={navItemStyle(current === m.id)}
                    title={m.t}
                  >
                    <ModuleIcon iconKey={m.iconKey} className="w-4 h-4 shrink-0" />
                    {!compact && <span className="truncate">{m.t}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Account & Theme Area */}
        <div
          className="pt-3 mt-3 space-y-2"
          style={{
            borderTop: isDarkSidebar
              ? '1px solid rgba(255,255,255,0.16)'
              : '1px solid var(--bd)',
          }}
        >
          {!compact && (
            <div
              className="px-2.5 py-2 rounded-lg flex items-center gap-2.5"
              style={{
                backgroundColor: isDarkSidebar
                  ? 'rgba(255,255,255,0.1)'
                  : 'var(--surface-2)',
              }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: isDarkSidebar
                    ? 'rgba(255,255,255,0.2)'
                    : 'var(--ac-soft)',
                  color: isDarkSidebar ? '#fff' : 'var(--ac)',
                }}
              >
                {session.role === 'leader' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate">{session.name}</div>
                <div
                  className="text-[11px] truncate"
                  style={{
                    color: isDarkSidebar ? 'rgba(255,255,255,0.72)' : 'var(--mut)',
                  }}
                >
                  {roleLabel}
                </div>
              </div>
            </div>
          )}

          <div className={`flex ${compact ? 'flex-col gap-1.5' : 'gap-1.5'}`}>
            <button
              type="button"
              onClick={onOpenTheme}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                isDarkSidebar
                  ? 'bg-white/12 hover:bg-white/20 text-white'
                  : 'hover:opacity-90'
              }`}
              style={
                isDarkSidebar
                  ? {}
                  : {
                      backgroundColor: 'var(--surface-2)',
                      color: 'var(--tx-2)',
                    }
              }
              title="Tùy chỉnh giao diện"
            >
              <Palette className="w-3.5 h-3.5 shrink-0" />
              {!compact && <span>Giao diện</span>}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                isDarkSidebar
                  ? 'bg-white/12 hover:bg-white/20 text-white'
                  : 'hover:opacity-90'
              }`}
              style={
                isDarkSidebar
                  ? {}
                  : {
                      backgroundColor: 'var(--surface-2)',
                      color: 'var(--er)',
                    }
              }
              title="Đăng xuất / Đổi vai trò"
              aria-label="Đăng xuất / Đổi vai trò"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {!compact && <span>Thoát</span>}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-full overflow-hidden transition-[width] duration-200 ${
          isCompact ? 'w-[68px]' : 'w-[252px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Top Header */}
      <div
        className="lg:hidden flex items-center justify-between px-4 h-14 shrink-0 sticky top-0 z-30"
        style={{
          backgroundColor: 'var(--surface)',
          borderBottom: '1px solid var(--bd)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg cursor-pointer"
            style={{ color: 'var(--tx)' }}
            aria-label="Mở menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm truncate" style={{ color: 'var(--tx)' }}>
            Quản lý Chuyên môn
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenTheme}
            className="p-2 rounded-lg cursor-pointer"
            style={{ color: 'var(--tx-2)' }}
            aria-label="Tùy chỉnh giao diện"
          >
            <Palette className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-lg cursor-pointer"
            style={{ color: 'var(--er)' }}
            aria-label="Đổi vai trò"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          style={{ backgroundColor: 'rgba(10, 15, 25, 0.5)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="w-[272px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
