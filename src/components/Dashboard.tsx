import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  Paperclip,
  ScanLine,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppState, RecordItem, RouteId, Session } from '../types';
import { MODULES, pct } from '../config/modules';
import { getClassList } from '../utils/storage';
import { ModuleIcon } from './ModuleIcon';

interface DashboardProps {
  state: AppState;
  session: Session;
  onNavigate: (id: RouteId) => void;
  onQuickScan?: () => void;
  onSeed: () => void;
}

export function Dashboard({ state, session, onNavigate, onQuickScan, onSeed }: DashboardProps) {
  const { info, data } = state;
  const isLeader = session.role === 'leader';

  const allRecords: { module: (typeof MODULES)[number]; record: RecordItem }[] = [];
  let total = 0;
  let totalAttachments = 0;
  let pending = 0;
  let passedSum = 0;
  let sizeSum = 0;

  for (const m of MODULES) {
    const rows = data[m.id] || [];
    for (const r of rows) {
      total++;
      if (Array.isArray(r.attachments)) totalAttachments += r.attachments.length;
      allRecords.push({ module: m, record: r });
      if (['tt', 'dd'].some((k) => /^(Chờ|Chưa|Đang|Dự thảo|Cần)/.test(String(r[k] || '')))) {
        pending++;
      }
      if (/^kt/.test(m.id)) {
        passedSum += Number(r.dat) || 0;
        sizeSum += Number(r.si) || 0;
      }
    }
  }

  const maxCount = Math.max(1, ...MODULES.map((m) => (data[m.id] || []).length));
  const recent = allRecords
    .sort((a, b) => (b.record.ts || 0) - (a.record.ts || 0))
    .slice(0, 6);

  const classList = getClassList(state);
  const myProfile = info.mem.find(
    (m) => m.ten.trim().toLowerCase() === session.name.trim().toLowerCase()
  );
  const dutyCount = info.mem.filter((m) => m.kiemNhiem?.trim()).length;

  return (
    <div className="space-y-6">
      {/* Primary Banner */}
      <div
        className="p-6 lg:p-7 text-white flex flex-col md:flex-row md:items-center justify-between gap-5"
        style={{
          borderRadius: 'var(--radius-lg)',
          background:
            'linear-gradient(125deg, var(--ac) 0%, color-mix(in srgb, var(--ac) 60%, var(--ac2)) 100%)',
        }}
      >
        <div className="min-w-0">
          <p className="text-xs font-medium text-white/80 mb-1.5">
            {info.truong ? `${info.truong} · ` : ''}Năm học {info.nam || '2026–2027'} · Xin chào,{' '}
            {session.name} ({isLeader ? 'Tổ trưởng CM' : 'Thành viên'})
          </p>
          <h1
            className="text-2xl lg:text-3xl font-bold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            {info.to ? `Tổ ${info.to}` : 'Tổ chuyên môn'}
          </h1>
          <p className="text-sm text-white/85 mt-1.5">
            {info.tt ? `Tổ trưởng: ${info.tt} · ` : ''}
            <span className="tabular-nums">{info.mem.length}</span> thành viên ·{' '}
            <span className="tabular-nums">{totalAttachments}</span> minh chứng
            {classList.length > 0 && (
              <>
                {' '}
                · <span className="tabular-nums">{classList.length}</span> lớp phụ trách
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('bb')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white text-slate-900 hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            Biên bản họp tổ
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mc')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Paperclip className="w-3.5 h-3.5" />
            Minh chứng
          </button>
          {onQuickScan && (
            <button
              type="button"
              onClick={onQuickScan}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ScanLine className="w-3.5 h-3.5" />
              Quét ảnh
            </button>
          )}
          {total === 0 && isLeader && (
            <button
              type="button"
              onClick={onSeed}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Nạp dữ liệu mẫu
            </button>
          )}
        </div>
      </div>

      {/* Member Personal Summary Line (for Thành viên or if profile has lopDay/kiemNhiem) */}
      {myProfile && (myProfile.lopDay || myProfile.kiemNhiem) && (
        <div
          className="app-card-flat px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="font-semibold" style={{ color: 'var(--tx)' }}>
              Phân công của bạn:
            </span>
            {myProfile.lopDay && (
              <span style={{ color: 'var(--tx-2)' }}>
                <span style={{ color: 'var(--mut)' }}>Lớp dạy: </span>
                <strong className="font-medium tabular-nums">{myProfile.lopDay}</strong>
              </span>
            )}
            {myProfile.kiemNhiem && (
              <span style={{ color: 'var(--tx-2)' }}>
                <span style={{ color: 'var(--mut)' }}>Kiêm nhiệm: </span>
                <strong className="font-medium">{myProfile.kiemNhiem}</strong>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('info')}
            className="text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:underline whitespace-nowrap"
            style={{ color: 'var(--ac)' }}
          >
            Chỉnh sửa
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Thành viên tổ',
            value: String(info.mem.length),
            sub: `${dutyCount} có kiêm nhiệm`,
            icon: Users,
          },
          {
            label: 'Hồ sơ đã lưu',
            value: String(total),
            sub: `${MODULES.length} danh mục`,
            icon: FolderOpen,
          },
          {
            label: 'Việc cần xử lý',
            value: String(pending),
            sub: 'Chờ duyệt / đang xử lý',
            icon: Clock,
          },
          {
            label: 'Tỉ lệ đạt kiểm tra',
            value: pct(passedSum, sizeSum),
            sub: sizeSum > 0 ? `${passedSum}/${sizeSum} lượt HS` : 'Chưa có điểm',
            icon: CheckCircle2,
          },
        ].map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="app-card-flat" style={{ padding: 'var(--card-p)' }}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-medium" style={{ color: 'var(--mut)' }}>
                  {label}
                </div>
                <div
                  className="text-2xl lg:text-3xl font-bold tracking-tight tabular-nums mt-1.5"
                  style={{ color: 'var(--tx)' }}
                >
                  {value}
                </div>
                <div className="text-xs mt-1 truncate" style={{ color: 'var(--mut)' }}>
                  {sub}
                </div>
              </div>
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--ac-soft)', color: 'var(--ac)' }}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Module Quick Links Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold" style={{ color: 'var(--tx)' }}>
            Các mục hồ sơ
          </h2>
          <span className="text-xs" style={{ color: 'var(--mut)' }}>
            Chọn để xem hoặc cập nhật
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {MODULES.map((m) => {
            const count = (data[m.id] || []).length;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigate(m.id)}
                className="app-card-flat text-left group transition-all cursor-pointer hover:border-[var(--ac)]"
                style={{ padding: 'var(--card-p)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs" style={{ color: 'var(--mut)' }}>
                    {m.g}
                  </span>
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                    style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ac)' }}
                  >
                    <ModuleIcon iconKey={m.iconKey} className="w-4 h-4" />
                  </span>
                </div>
                <div className="font-semibold text-sm leading-snug" style={{ color: 'var(--tx)' }}>
                  {m.t}
                </div>
                <div
                  className="text-xs mt-1.5 flex items-center justify-between tabular-nums"
                  style={{ color: 'var(--mut)' }}
                >
                  <span>{count} hồ sơ</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="app-card-flat" style={{ padding: 'var(--card-p)' }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--tx)' }}>
            Phân bố hồ sơ theo mục
          </h3>
          <div className="space-y-3">
            {MODULES.map((m) => {
              const count = (data[m.id] || []).length;
              const widthPct = count > 0 ? Math.max(4, Math.round((count / maxCount) * 100)) : 0;
              return (
                <div key={m.id} className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate(m.id)}
                    className="w-32 sm:w-36 shrink-0 text-left truncate cursor-pointer hover:underline"
                    style={{ color: 'var(--tx-2)' }}
                  >
                    {m.shortT}
                  </button>
                  <div
                    className="flex-1 h-2.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--surface-2)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${widthPct}%`,
                        background:
                          'linear-gradient(90deg, var(--ac) 0%, var(--ac2) 100%)',
                      }}
                    />
                  </div>
                  <span
                    className="w-7 text-right font-semibold tabular-nums"
                    style={{ color: 'var(--tx)' }}
                  >
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="app-card-flat" style={{ padding: 'var(--card-p)' }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--tx)' }}>
            Cập nhật gần đây
          </h3>
          {recent.length > 0 ? (
            <div className="divide-y" style={{ borderColor: 'var(--bd)' }}>
              {recent.map(({ module, record }) => (
                <button
                  key={`${module.id}-${record.id}`}
                  type="button"
                  onClick={() => onNavigate(module.id)}
                  className="w-full py-2.5 first:pt-0 last:pb-0 flex items-center gap-3 text-left cursor-pointer group"
                  style={{ borderColor: 'var(--bd)' }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ac)' }}
                  >
                    <ModuleIcon iconKey={module.iconKey} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-sm font-medium truncate group-hover:underline"
                      style={{ color: 'var(--tx)' }}
                    >
                      {module.ti(record) || '(Chưa đặt tên)'}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--mut)' }}>
                      {module.shortT}
                      {record.gv ? ` · ${record.gv}` : ''}
                    </div>
                  </div>
                  <ArrowRight
                    className="w-3.5 h-3.5 shrink-0 opacity-40 group-hover:opacity-100"
                    style={{ color: 'var(--mut)' }}
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-sm" style={{ color: 'var(--mut)' }}>
              Chưa có hồ sơ nào. Hãy chọn một mục bên cạnh để bắt đầu nhập liệu.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
