import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  KeyRound,
  Palette,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { AppState, UserRole } from '../types';
import { getMemberNames } from '../utils/storage';

interface LoginScreenProps {
  state: AppState;
  onLogin: (role: UserRole, name: string) => void;
  onSeed: () => void;
  onOpenTheme: () => void;
}

export function LoginScreen({ state, onLogin, onSeed, onOpenTheme }: LoginScreenProps) {
  const memberNames = useMemo(() => getMemberNames(state), [state]);
  const [role, setRole] = useState<UserRole>('leader');
  const [selectedName, setSelectedName] = useState<string>(
    state.info.tt || memberNames[0] || ''
  );
  const [customName, setCustomName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setError('');
    setPin('');
    if (nextRole === 'leader') {
      setSelectedName(state.info.tt || memberNames[0] || '');
    } else {
      const firstMember =
        state.info.mem.find((m) => m.ten && m.ten !== state.info.tt)?.ten ||
        memberNames[0] ||
        '';
      setSelectedName(firstMember);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const finalName = (
      selectedName === '__custom__' ? customName : selectedName || customName
    ).trim();

    if (!finalName) {
      setError('Vui lòng chọn hoặc nhập họ và tên để đăng nhập.');
      return;
    }

    if (state.auth.requirePin) {
      const expected = role === 'leader' ? state.auth.leaderPin : state.auth.memberPin;
      if (pin.trim() !== expected) {
        setError(
          `Mã PIN ${role === 'leader' ? 'Tổ trưởng CM' : 'Thành viên'} chưa chính xác.`
        );
        return;
      }
    }

    onLogin(role, finalName);
  };

  const hasData =
    state.info.mem.length > 0 ||
    Object.values(state.data).some((rows) => Array.isArray(rows) && rows.length > 0);

  return (
    <div
      className="min-h-screen w-full flex flex-col lg:flex-row"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--tx)' }}
    >
      {/* Left Brand / Overview Panel */}
      <div
        className="lg:w-[46%] xl:w-[44%] flex flex-col justify-between p-8 lg:p-12 xl:p-14 text-white relative overflow-hidden"
        style={{
          background:
            'linear-gradient(155deg, var(--ac) 0%, color-mix(in srgb, var(--ac) 52%, #0a101d) 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 w-80 h-80 rounded-full opacity-15 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }}
        />
        <div
          aria-hidden="true"
          className="absolute -left-20 -bottom-24 w-96 h-96 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--ac2) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/20">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-base tracking-tight whitespace-nowrap">
              Quản lý Chuyên môn
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenTheme}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/15 hover:bg-white/25 border border-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            Giao diện
          </button>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-md">
          <p className="text-xs font-medium text-white/75 tracking-wide mb-3">
            {state.info.truong ? state.info.truong : 'Hồ sơ tổ chuyên môn'} · Năm học{' '}
            {state.info.nam || '2026–2027'}
          </p>
          <h1
            className="text-3xl lg:text-4xl font-bold leading-tight tracking-tight text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            {state.info.to ? `Tổ ${state.info.to}` : 'Không gian làm việc Tổ chuyên môn'}
          </h1>
          <p className="text-sm lg:text-[15px] text-white/85 leading-relaxed mb-8">
            Tổng hợp hồ sơ họp tổ, kiểm tra đánh giá, dự giờ, lớp dạy, công tác kiêm nhiệm và
            văn bản hành chính trong một nơi gọn gàng, lưu trực tiếp trên trình duyệt.
          </p>

          <div className="space-y-3 border-t border-white/20 pt-6 text-sm text-white/90">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-white/80" />
              <span>
                <strong className="font-semibold">Tổ trưởng CM:</strong> quản lý toàn bộ hồ sơ,
                phân công lớp dạy, kiêm nhiệm và cấu hình tổ.
              </span>
            </div>
            <div className="flex items-start gap-3">
              <UserCheck className="w-4 h-4 mt-0.5 shrink-0 text-white/80" />
              <span>
                <strong className="font-semibold">Thành viên:</strong> xem hồ sơ chung, tự nhập
                và cập nhật lớp dạy, kiêm nhiệm và bài kiểm tra của mình.
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-white/70">
          <span className="tabular-nums">
            {state.info.mem.length} thành viên ·{' '}
            {Object.values(state.data).reduce((sum, arr) => sum + (arr?.length || 0), 0)} hồ sơ
          </span>
          <span>Dữ liệu lưu cục bộ trên máy</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md">
          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--tx)' }}>
              Đăng nhập hệ thống
            </h2>
            <p className="text-sm mt-1.5" style={{ color: 'var(--mut)' }}>
              Chọn vai trò làm việc và xác nhận họ tên để vào bảng điều khiển.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection Cards */}
            <div>
              <label
                className="block text-xs font-semibold mb-2"
                style={{ color: 'var(--tx-2)' }}
              >
                Vai trò đăng nhập
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoleChange('leader')}
                  className="relative text-left p-3.5 transition-all cursor-pointer"
                  style={{
                    borderRadius: 'var(--radius)',
                    border:
                      role === 'leader' ? '2px solid var(--ac)' : '1px solid var(--bd-strong)',
                    backgroundColor: role === 'leader' ? 'var(--ac-soft)' : 'var(--surface)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <ShieldCheck
                      className="w-5 h-5"
                      style={{ color: role === 'leader' ? 'var(--ac)' : 'var(--mut)' }}
                    />
                    {role === 'leader' && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: 'var(--ac)', color: 'var(--ac-tx)' }}
                      >
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm" style={{ color: 'var(--tx)' }}>
                    Tổ trưởng CM
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
                    Toàn quyền quản lý
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange('member')}
                  className="relative text-left p-3.5 transition-all cursor-pointer"
                  style={{
                    borderRadius: 'var(--radius)',
                    border:
                      role === 'member' ? '2px solid var(--ac)' : '1px solid var(--bd-strong)',
                    backgroundColor: role === 'member' ? 'var(--ac-soft)' : 'var(--surface)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Users
                      className="w-5 h-5"
                      style={{ color: role === 'member' ? 'var(--ac)' : 'var(--mut)' }}
                    />
                    {role === 'member' && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: 'var(--ac)', color: 'var(--ac-tx)' }}
                      >
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm" style={{ color: 'var(--tx)' }}>
                    Thành viên
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
                    Xem & cập nhật cá nhân
                  </div>
                </button>
              </div>
            </div>

            {/* Name Selection or Input */}
            <div>
              <label
                htmlFor="login-name"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--tx-2)' }}
              >
                Họ và tên {role === 'leader' ? 'Tổ trưởng CM' : 'giáo viên'}
              </label>
              {memberNames.length > 0 ? (
                <div className="space-y-2.5">
                  <select
                    id="login-name"
                    className="app-input"
                    value={selectedName}
                    onChange={(e) => {
                      setSelectedName(e.target.value);
                      setError('');
                    }}
                  >
                    <option value="">— Chọn tên trong danh sách tổ —</option>
                    {memberNames.map((n) => {
                      const info = state.info.mem.find((m) => m.ten === n);
                      return (
                        <option key={n} value={n}>
                          {n}
                          {info?.cv ? ` (${info.cv})` : ''}
                        </option>
                      );
                    })}
                    <option value="__custom__">+ Nhập tên khác...</option>
                  </select>
                  {selectedName === '__custom__' && (
                    <input
                      type="text"
                      className="app-input"
                      placeholder="Nhập họ và tên của bạn"
                      value={customName}
                      onChange={(e) => {
                        setCustomName(e.target.value);
                        setError('');
                      }}
                      autoFocus
                    />
                  )}
                </div>
              ) : (
                <input
                  id="login-name"
                  type="text"
                  className="app-input"
                  placeholder={
                    role === 'leader' ? 'VD: Nguyễn Văn An' : 'VD: Lê Minh Châu'
                  }
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    setError('');
                  }}
                />
              )}
            </div>

            {/* Optional PIN Field */}
            {state.auth.requirePin && (
              <div>
                <label
                  htmlFor="login-pin"
                  className="flex items-center gap-1.5 text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--tx-2)' }}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Mã PIN xác nhận
                </label>
                <input
                  id="login-pin"
                  type="password"
                  inputMode="numeric"
                  className="app-input font-data tracking-widest"
                  placeholder="Nhập mã PIN"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setError('');
                  }}
                />
              </div>
            )}

            {error && (
              <div
                className="px-3.5 py-2.5 text-xs font-medium"
                style={{
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--er-soft)',
                  color: 'var(--er)',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="app-btn-primary w-full flex items-center justify-center gap-2 py-2.5 text-sm"
            >
              <span>
                Vào với vai trò {role === 'leader' ? 'Tổ trưởng CM' : 'Thành viên'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div
            className="mt-6 pt-5 flex flex-wrap items-center justify-between gap-3 text-xs"
            style={{ borderTop: '1px solid var(--bd)', color: 'var(--mut)' }}
          >
            {!hasData ? (
              <button
                type="button"
                onClick={onSeed}
                className="font-medium underline underline-offset-2 cursor-pointer"
                style={{ color: 'var(--ac)' }}
              >
                Nạp dữ liệu mẫu để dùng thử
              </button>
            ) : (
              <span>
                {state.auth.requirePin
                  ? 'Đang bật khóa mã PIN'
                  : 'Có thể bật mã PIN trong mục Thông tin tổ'}
              </span>
            )}
            <button
              type="button"
              onClick={onOpenTheme}
              className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:underline"
              style={{ color: 'var(--tx-2)' }}
            >
              <Palette className="w-3.5 h-3.5" />
              Đổi giao diện
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
