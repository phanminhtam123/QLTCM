import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Home,
  KeyRound,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppState, AuthConfig, DeptInfo, Member, Session } from '../types';
import { DUTY_SUGGESTIONS, ROLE_SUGGESTIONS } from '../config/modules';
import { exportJSONBackup, getClassList, getMemberNames } from '../utils/storage';

interface InfoViewProps {
  state: AppState;
  session: Session;
  onSaveInfo: (info: DeptInfo, auth: AuthConfig) => void;
  onGoHome?: () => void;
  onSeed: () => void;
  onImportBackup: (parsed: Partial<AppState>) => void;
  onToast: (msg: string) => void;
}

const EMPTY_MEMBER: Member = {
  ten: '',
  cv: '',
  mon: '',
  lopDay: '',
  kiemNhiem: '',
  sdt: '',
};

export function InfoView({
  state,
  session,
  onSaveInfo,
  onGoHome,
  onSeed,
  onImportBackup,
  onToast,
}: InfoViewProps) {
  const isLeader = session.role === 'leader';
  const [draft, setDraft] = useState<DeptInfo>(() =>
    JSON.parse(JSON.stringify(state.info))
  );
  const [authDraft, setAuthDraft] = useState<AuthConfig>(() => ({ ...state.auth }));
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(state.info)));
    setAuthDraft({ ...state.auth });
  }, [state.info, state.auth]);

  const memberNames = getMemberNames(state);
  const classList = getClassList(state);

  const updateInfo = <K extends keyof DeptInfo>(key: K, val: DeptInfo[K]) => {
    setDraft((prev) => ({ ...prev, [key]: val }));
  };

  const updateMember = (idx: number, field: keyof Member, val: string) => {
    setDraft((prev) => {
      const next = [...prev.mem];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, mem: next };
    });
  };

  const addMember = () => {
    setDraft((prev) => ({ ...prev, mem: [...prev.mem, { ...EMPTY_MEMBER }] }));
  };

  const removeMember = (idx: number) => {
    setDraft((prev) => ({ ...prev, mem: prev.mem.filter((_, i) => i !== idx) }));
  };

  const isMyRow = (m: Member) =>
    m.ten.trim().toLowerCase() === session.name.trim().toLowerCase();

  const handleSave = () => {
    const cleanedMem = draft.mem.filter((m) => m.ten.trim().length > 0);
    onSaveInfo({ ...draft, mem: cleanedMem }, authDraft);
  };

  const handleReset = () => {
    setDraft(JSON.parse(JSON.stringify(state.info)));
    setAuthDraft({ ...state.auth });
    onToast('Đã khôi phục thông tin đã lưu');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object') {
          onToast('Tệp sao lưu không hợp lệ');
          return;
        }
        onImportBackup(parsed);
      } catch {
        onToast('Không thể đọc tệp JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const canEditRow = (m: Member) => isLeader || isMyRow(m);
  const myRowExists = draft.mem.some((m) => isMyRow(m));

  const addOwnProfile = () => {
    setDraft((prev) => ({
      ...prev,
      mem: [...prev.mem, { ...EMPTY_MEMBER, ten: session.name, cv: 'Giáo viên' }],
    }));
  };

  return (
    <div className="space-y-5">
      {onGoHome && (
        <div>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--bd)',
              color: 'var(--tx-2)',
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <Home className="w-3.5 h-3.5" />
            <span>Quay về màn hình chính</span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--tx)' }}>
            Thông tin tổ chuyên môn
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--mut)' }}>
            {isLeader
              ? 'Nhập một lần và lưu làm mặc định. Danh sách thành viên, lớp dạy và kiêm nhiệm sẽ tự động gợi ý trong các biểu mẫu khác.'
              : 'Chế độ Thành viên: Bạn có thể xem thông tin chung của tổ và tự cập nhật dòng thông tin (Lớp dạy, Kiêm nhiệm, Môn dạy, SĐT) của chính mình.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleReset} className="app-btn-secondary inline-flex items-center gap-1.5 text-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            Hoàn tác
          </button>
          <button type="button" onClick={handleSave} className="app-btn-primary inline-flex items-center gap-1.5 text-xs">
            <Save className="w-3.5 h-3.5" />
            Lưu thay đổi
          </button>
        </div>
      </div>

      {/* Unit Info Section */}
      <section className="app-card-flat" style={{ padding: 'var(--card-p)' }}>
        <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--tx)' }}>
          Đơn vị & thông tin chung
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
              Tên trường
            </label>
            <input
              className="app-input"
              value={draft.truong}
              disabled={!isLeader}
              placeholder="Trường THPT..."
              onChange={(e) => updateInfo('truong', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
              Năm học
            </label>
            <input
              className="app-input tabular-nums"
              value={draft.nam}
              disabled={!isLeader}
              placeholder="2026–2027"
              onChange={(e) => updateInfo('nam', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
              Tên tổ chuyên môn
            </label>
            <input
              className="app-input"
              value={draft.to}
              disabled={!isLeader}
              placeholder="VD: Toán – Tin"
              onChange={(e) => updateInfo('to', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
              Tổ trưởng CM
            </label>
            <input
              className="app-input"
              list="info-mems-list"
              value={draft.tt}
              disabled={!isLeader}
              placeholder="Họ và tên tổ trưởng"
              onChange={(e) => updateInfo('tt', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
              Tổ phó CM
            </label>
            <input
              className="app-input"
              list="info-mems-list"
              value={draft.tp}
              disabled={!isLeader}
              placeholder="Họ và tên tổ phó"
              onChange={(e) => updateInfo('tp', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
              Điện thoại liên hệ
            </label>
            <input
              className="app-input tabular-nums"
              value={draft.sdt}
              disabled={!isLeader}
              placeholder="0900 000 000"
              onChange={(e) => updateInfo('sdt', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
              Email tổ chuyên môn
            </label>
            <input
              className="app-input"
              value={draft.email}
              disabled={!isLeader}
              placeholder="tochuyenmon@school.edu.vn"
              onChange={(e) => updateInfo('email', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
              Lớp dạy phụ trách chung
            </label>
            <input
              className="app-input"
              value={draft.lopChung}
              disabled={!isLeader}
              placeholder="VD: 10A1, 10A2, 11A1, 12A3"
              onChange={(e) => updateInfo('lopChung', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
              Kiêm nhiệm chung của tổ
            </label>
            <input
              className="app-input"
              value={draft.knChung}
              disabled={!isLeader}
              placeholder="VD: Phòng máy, Bồi dưỡng HSG, CLB STEM"
              onChange={(e) => updateInfo('knChung', e.target.value)}
            />
          </div>
        </div>
        {classList.length > 0 && (
          <p className="text-xs mt-3" style={{ color: 'var(--mut)' }}>
            Tổng hợp các lớp đang gợi ý tự động: <strong style={{ color: 'var(--tx-2)' }}>{classList.join(', ')}</strong>
          </p>
        )}
      </section>

      {/* Members Section (with Lớp dạy & Kiêm nhiệm) */}
      <section className="app-card-flat" style={{ padding: 'var(--card-p)' }}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold" style={{ color: 'var(--tx)' }}>
              Thành viên tổ, lớp dạy & kiêm nhiệm
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
              Mỗi thành viên gồm họ tên, chức vụ, môn dạy, <strong style={{ color: 'var(--tx-2)' }}>lớp dạy</strong>, <strong style={{ color: 'var(--tx-2)' }}>kiêm nhiệm</strong> và số điện thoại.
            </p>
          </div>
          {isLeader ? (
            <button
              type="button"
              onClick={addMember}
              className="app-btn-secondary inline-flex items-center gap-1.5 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm thành viên
            </button>
          ) : !myRowExists ? (
            <button
              type="button"
              onClick={addOwnProfile}
              className="app-btn-secondary inline-flex items-center gap-1.5 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm hồ sơ của tôi
            </button>
          ) : null}
        </div>

        {draft.mem.length === 0 ? (
          <div className="py-8 text-center text-sm" style={{ color: 'var(--mut)' }}>
            Chưa có thành viên nào trong danh sách.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full app-table min-w-[820px]">
              <thead>
                <tr>
                  <th style={{ width: '18%' }}>Họ và tên</th>
                  <th style={{ width: '13%' }}>Chức vụ</th>
                  <th style={{ width: '11%' }}>Môn dạy</th>
                  <th style={{ width: '18%' }}>Lớp dạy</th>
                  <th style={{ width: '24%' }}>Kiêm nhiệm</th>
                  <th style={{ width: '12%' }}>Điện thoại</th>
                  {isLeader && <th style={{ width: '4%' }}></th>}
                </tr>
              </thead>
              <tbody>
                {draft.mem.map((m, idx) => {
                  const editable = canEditRow(m);
                  const mine = isMyRow(m);
                  return (
                    <tr
                      key={idx}
                      style={
                        mine && !isLeader
                          ? { backgroundColor: 'var(--ac-soft)' }
                          : undefined
                      }
                    >
                      <td>
                        <input
                          className="app-input text-xs py-1.5"
                          value={m.ten}
                          disabled={!isLeader}
                          placeholder="Họ và tên"
                          onChange={(e) => updateMember(idx, 'ten', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="app-input text-xs py-1.5"
                          list="info-roles-list"
                          value={m.cv}
                          disabled={!editable}
                          placeholder="Chức vụ"
                          onChange={(e) => updateMember(idx, 'cv', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="app-input text-xs py-1.5"
                          value={m.mon}
                          disabled={!editable}
                          placeholder="Môn dạy"
                          onChange={(e) => updateMember(idx, 'mon', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="app-input text-xs py-1.5"
                          value={m.lopDay}
                          disabled={!editable}
                          placeholder="VD: 10A1, 11A2"
                          onChange={(e) => updateMember(idx, 'lopDay', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="app-input text-xs py-1.5"
                          list="info-duties-list"
                          value={m.kiemNhiem}
                          disabled={!editable}
                          placeholder="VD: GVCN 10A1, Bí thư Đoàn"
                          onChange={(e) => updateMember(idx, 'kiemNhiem', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="app-input text-xs py-1.5 tabular-nums"
                          value={m.sdt}
                          disabled={!editable}
                          placeholder="SĐT"
                          onChange={(e) => updateMember(idx, 'sdt', e.target.value)}
                        />
                      </td>
                      {isLeader && (
                        <td className="text-right">
                          <button
                            type="button"
                            onClick={() => removeMember(idx)}
                            className="app-btn-danger p-1.5"
                            title="Xóa thành viên"
                            aria-label="Xóa thành viên"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Leader-only Controls: PIN Lock & Backup */}
      {isLeader && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="app-card-flat" style={{ padding: 'var(--card-p)' }}>
            <div className="flex items-center gap-2 mb-3">
              <KeyRound className="w-4 h-4" style={{ color: 'var(--ac)' }} />
              <h2 className="text-sm font-bold" style={{ color: 'var(--tx)' }}>
                Khóa đăng nhập theo vai trò (tùy chọn)
              </h2>
            </div>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer mb-4">
              <input
                type="checkbox"
                checked={authDraft.requirePin}
                onChange={(e) =>
                  setAuthDraft((prev) => ({ ...prev, requirePin: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--ac)]"
              />
              <span style={{ color: 'var(--tx-2)' }}>
                Yêu cầu nhập mã PIN khi đăng nhập
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
                  PIN Tổ trưởng CM
                </label>
                <input
                  className="app-input font-data tracking-widest"
                  value={authDraft.leaderPin}
                  disabled={!authDraft.requirePin}
                  onChange={(e) =>
                    setAuthDraft((prev) => ({ ...prev, leaderPin: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
                  PIN Thành viên
                </label>
                <input
                  className="app-input font-data tracking-widest"
                  value={authDraft.memberPin}
                  disabled={!authDraft.requirePin}
                  onChange={(e) =>
                    setAuthDraft((prev) => ({ ...prev, memberPin: e.target.value }))
                  }
                />
              </div>
            </div>
            <p className="text-xs mt-3" style={{ color: 'var(--mut)' }}>
              Nhấn “Lưu thay đổi” để áp dụng thiết lập mã PIN.
            </p>
          </section>

          <section className="app-card-flat" style={{ padding: 'var(--card-p)' }}>
            <h2 className="text-sm font-bold mb-2" style={{ color: 'var(--tx)' }}>
              Sao lưu & dữ liệu mẫu
            </h2>
            <p className="text-xs mb-4" style={{ color: 'var(--mut)' }}>
              Xuất toàn bộ hồ sơ ra tệp JSON để sao lưu hoặc chuyển sang máy tính khác.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => exportJSONBackup(state)}
                className="app-btn-secondary inline-flex items-center gap-1.5 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Xuất sao lưu JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="app-btn-secondary inline-flex items-center gap-1.5 text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Khôi phục từ JSON
              </button>
              <button
                type="button"
                onClick={onSeed}
                className="app-btn-secondary inline-flex items-center gap-1.5 text-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Nạp dữ liệu mẫu
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportFile}
              />
            </div>
          </section>
        </div>
      )}

      <datalist id="info-mems-list">
        {memberNames.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      <datalist id="info-roles-list">
        {ROLE_SUGGESTIONS.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>
      <datalist id="info-duties-list">
        {DUTY_SUGGESTIONS.map((d) => (
          <option key={d} value={d} />
        ))}
      </datalist>
    </div>
  );
}
