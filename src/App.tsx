import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  Attachment,
  AuthConfig,
  DeptInfo,
  RecordItem,
  RouteId,
  UIPrefs,
  UserRole,
} from './types';
import { buildSeedState, getModuleById, today } from './config/modules';
import {
  canEditRecord,
  getClassList,
  getMemberNames,
  loadState,
  saveState,
} from './utils/storage';
import { LoginScreen } from './components/LoginScreen';
import { Navigation } from './components/Navigation';
import { ThemePanel } from './components/ThemePanel';
import { Dashboard } from './components/Dashboard';
import { InfoView } from './components/InfoView';
import { ModuleView } from './components/ModuleView';
import { RecordModal } from './components/RecordModal';
import { RecordDetailModal } from './components/RecordDetailModal';
import { DocumentScannerModal } from './components/DocumentScannerModal';
import { BatchMinutesModal } from './components/BatchMinutesModal';
import { ConfirmModal } from './components/ConfirmModal';

function applyThemeToDOM(ui: UIPrefs) {
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldBeDark = ui.mode === 'dark' || (ui.mode === 'auto' && prefersDark);

  root.classList.toggle('dark', shouldBeDark);
  root.dataset.accent = ui.ac;
  root.dataset.font = ui.font;
  root.dataset.fontSize = ui.fontSize;
  root.dataset.density = ui.density;
  root.dataset.radius = ui.radius;
}

function readHashRoute(): RouteId {
  const raw = (window.location.hash || '#home').slice(1);
  if (raw === 'info' || getModuleById(raw)) return raw;
  return 'home';
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [route, setRoute] = useState<RouteId>(() => readHashRoute());
  const [themeOpen, setThemeOpen] = useState(false);
  const [quickScannerOpen, setQuickScannerOpen] = useState(false);
  const [batchMinutesOpen, setBatchMinutesOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);

  // Modal states
  const [recordModal, setRecordModal] = useState<{
    open: boolean;
    moduleId: string;
    record: RecordItem | null;
  }>({ open: false, moduleId: '', record: null });

  const [detailModal, setDetailModal] = useState<{
    open: boolean;
    moduleId: string;
    recordId: string;
  }>({ open: false, moduleId: '', recordId: '' });

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message?: string;
    danger?: boolean;
    onConfirm: () => void;
  }>({ open: false, title: '', onConfirm: () => {} });

  const mainRef = useRef<HTMLElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  }, []);

  // Persist state on changes & notify if storage quota is full
  useEffect(() => {
    const ok = saveState(state);
    if (!ok) {
      showToast(
        'Bộ nhớ trình duyệt đã đầy. Hãy gỡ bớt tệp đính kèm lớn hoặc dùng liên kết Google Drive.'
      );
    }
  }, [state, showToast]);

  // Apply theme prefs to document root & watch OS color scheme
  useEffect(() => {
    applyThemeToDOM(state.ui);
    if (state.ui.mode !== 'auto' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyThemeToDOM(state.ui);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [state.ui]);

  // Sync hash navigation
  useEffect(() => {
    const onHash = () => {
      setRoute(readHashRoute());
      if (mainRef.current) mainRef.current.scrollTop = 0;
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((id: RouteId) => {
    window.location.hash = `#${id}`;
    setRoute(id);
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, []);

  const updateUI = useCallback((patch: Partial<UIPrefs>) => {
    setState((prev) => ({ ...prev, ui: { ...prev.ui, ...patch } }));
  }, []);

  const cycleMode = useCallback(() => {
    setState((prev) => {
      const next =
        prev.ui.mode === 'auto' ? 'light' : prev.ui.mode === 'light' ? 'dark' : 'auto';
      return { ...prev, ui: { ...prev.ui, mode: next } };
    });
  }, []);

  const handleLogin = useCallback(
    (role: UserRole, name: string) => {
      setState((prev) => ({
        ...prev,
        session: { role, name, loggedInAt: Date.now() },
      }));
      navigate('home');
      showToast(`Đã đăng nhập: ${name} (${role === 'leader' ? 'Tổ trưởng CM' : 'Thành viên'})`);
    },
    [navigate, showToast]
  );

  const handleLogout = useCallback(() => {
    setState((prev) => ({ ...prev, session: null }));
    setThemeOpen(false);
    showToast('Đã đăng xuất khỏi phiên làm việc');
  }, [showToast]);

  const handleSeed = useCallback(() => {
    setState((prev) => buildSeedState(prev));
    showToast('Đã nạp dữ liệu mẫu đầy đủ lớp dạy và kiêm nhiệm');
  }, [showToast]);

  const handleSaveInfo = useCallback(
    (info: DeptInfo, auth: AuthConfig) => {
      setState((prev) => ({ ...prev, info, auth }));
      showToast('Đã lưu thông tin tổ làm mặc định');
    },
    [showToast]
  );

  const handleImportBackup = useCallback(
    (parsed: Partial<AppState>) => {
      setState((prev) => ({
        ...prev,
        info: parsed.info ? { ...prev.info, ...parsed.info } : prev.info,
        data: parsed.data && typeof parsed.data === 'object' ? parsed.data : prev.data,
        ui: parsed.ui ? { ...prev.ui, ...parsed.ui } : prev.ui,
      }));
      showToast('Đã khôi phục dữ liệu từ tệp sao lưu');
    },
    [showToast]
  );

  const memberNames = useMemo(() => getMemberNames(state), [state]);
  const classList = useMemo(() => getClassList(state), [state]);
  const currentModule = getModuleById(route);
  const modalModule = getModuleById(recordModal.moduleId);
  const detailModule = getModuleById(detailModal.moduleId);
  const detailRecord = detailModule
    ? (state.data[detailModule.id] || []).find((r) => r.id === detailModal.recordId) || null
    : null;

  const handleSaveRecord = useCallback(
    (values: Record<string, string>, attachments: Attachment[]) => {
      const m = getModuleById(recordModal.moduleId);
      if (!m || !state.session) return;

      setState((prev) => {
        const list = [...(prev.data[m.id] || [])];
        const existingIdx = recordModal.record
          ? list.findIndex((r) => r.id === recordModal.record!.id)
          : -1;
        if (existingIdx >= 0) {
          list[existingIdx] = {
            ...list[existingIdx],
            ...values,
            attachments,
            updatedAt: Date.now(),
          };
        } else {
          const newRec: RecordItem = {
            id:
              recordModal.record?.id ||
              `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
            ts: Date.now(),
            owner: (m.ownerField && values[m.ownerField]) || state.session!.name,
            ...values,
            attachments,
          };
          list.push(newRec);
        }
        return { ...prev, data: { ...prev.data, [m.id]: list } };
      });

      setRecordModal({ open: false, moduleId: '', record: null });
      showToast(
        attachments.length > 0
          ? `Đã lưu hồ sơ (${attachments.length} minh chứng)`
          : 'Đã lưu hồ sơ'
      );
    },
    [recordModal, state.session, showToast]
  );

  const handleDuplicateRecord = useCallback(
    (moduleId: string, record: RecordItem) => {
      if (!state.session) return;
      const copy: RecordItem = {
        ...JSON.parse(JSON.stringify(record)),
        id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        ts: Date.now(),
        owner: state.session.name,
      };
      if (typeof copy.ten === 'string' && copy.ten) {
        copy.ten = `${copy.ten} (bản sao)`;
      }
      setState((prev) => ({
        ...prev,
        data: {
          ...prev.data,
          [moduleId]: [...(prev.data[moduleId] || []), copy],
        },
      }));
      setDetailModal({ open: false, moduleId: '', recordId: '' });
      setRecordModal({ open: true, moduleId, record: copy });
      showToast('Đã nhân bản hồ sơ — bạn có thể chỉnh sửa và lưu lại');
    },
    [state.session, showToast]
  );

  const handleDeleteRecord = useCallback(
    (moduleId: string, record: RecordItem) => {
      setConfirmState({
        open: true,
        title: 'Xóa hồ sơ này?',
        message: 'Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa bản ghi đã chọn?',
        danger: true,
        onConfirm: () => {
          setState((prev) => ({
            ...prev,
            data: {
              ...prev.data,
              [moduleId]: (prev.data[moduleId] || []).filter((r) => r.id !== record.id),
            },
          }));
          setConfirmState((prev) => ({ ...prev, open: false }));
          showToast('Đã xóa hồ sơ');
        },
      });
    },
    [showToast]
  );

  const isTopbar = state.ui.layout === 'topbar';

  return (
    <>
      {!state.session ? (
        <LoginScreen
          state={state}
          onLogin={handleLogin}
          onSeed={handleSeed}
          onOpenTheme={() => setThemeOpen(true)}
        />
      ) : (
        <div
          className={`h-screen w-full flex overflow-hidden ${
            isTopbar ? 'flex-col' : 'flex-col lg:flex-row'
          }`}
          style={{ backgroundColor: 'var(--bg)', color: 'var(--tx)' }}
        >
          <Navigation
            current={route}
            ui={state.ui}
            session={state.session}
            deptName={state.info.to}
            onNavigate={navigate}
            onOpenTheme={() => setThemeOpen(true)}
            onCycleMode={cycleMode}
            onLogout={handleLogout}
          />

          <main
            ref={mainRef}
            className={`flex-1 min-w-0 overflow-y-auto ${detailModal.open ? 'no-print' : ''}`}
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-16">
              {route === 'info' ? (
                <InfoView
                  state={state}
                  session={state.session}
                  onSaveInfo={handleSaveInfo}
                  onGoHome={() => navigate('home')}
                  onSeed={handleSeed}
                  onImportBackup={handleImportBackup}
                  onToast={showToast}
                />
              ) : currentModule ? (
                <ModuleView
                  module={currentModule}
                  records={state.data[currentModule.id] || []}
                  viewMode={state.ui.view}
                  session={state.session}
                  onChangeView={(view) => updateUI({ view })}
                  onGoHome={() => navigate('home')}
                  onAdd={() =>
                    setRecordModal({ open: true, moduleId: currentModule.id, record: null })
                  }
                  onBatchCreate={
                    currentModule.id === 'bb'
                      ? () => setBatchMinutesOpen(true)
                      : undefined
                  }
                  onQuickScan={() => setQuickScannerOpen(true)}
                  onView={(record) =>
                    setDetailModal({ open: true, moduleId: currentModule.id, recordId: record.id })
                  }
                  onEdit={(record) =>
                    setRecordModal({ open: true, moduleId: currentModule.id, record })
                  }
                  onDuplicate={(record) => handleDuplicateRecord(currentModule.id, record)}
                  onDelete={(record) => handleDeleteRecord(currentModule.id, record)}
                />
              ) : (
                <Dashboard
                  state={state}
                  session={state.session}
                  onNavigate={navigate}
                  onQuickScan={() => setQuickScannerOpen(true)}
                  onSeed={handleSeed}
                />
              )}
            </div>
          </main>
        </div>
      )}

      {/* Theme Customizer Drawer */}
      <ThemePanel
        open={themeOpen}
        ui={state.ui}
        onChange={updateUI}
        onClose={() => setThemeOpen(false)}
      />

      {/* Record Add/Edit Modal */}
      {state.session && modalModule && (
        <RecordModal
          open={recordModal.open}
          module={modalModule}
          record={recordModal.record}
          session={state.session}
          headName={state.info.tt}
          memberNames={memberNames}
          classList={classList}
          memberCount={state.info.mem.length}
          onSave={handleSaveRecord}
          onClose={() => setRecordModal({ open: false, moduleId: '', record: null })}
        />
      )}

      {/* Record Detail & Print Modal */}
      {state.session && detailModule && (
        <RecordDetailModal
          open={detailModal.open}
          module={detailModule}
          record={detailRecord}
          info={state.info}
          canEdit={
            detailRecord
              ? canEditRecord(state.session.role, state.session.name, detailModule, detailRecord)
              : false
          }
          onEdit={() => {
            if (!detailRecord) return;
            setDetailModal({ open: false, moduleId: '', recordId: '' });
            setRecordModal({ open: true, moduleId: detailModule.id, record: detailRecord });
          }}
          onDuplicate={() => {
            if (!detailRecord) return;
            handleDuplicateRecord(detailModule.id, detailRecord);
          }}
          onClose={() => setDetailModal({ open: false, moduleId: '', recordId: '' })}
        />
      )}

      {/* Quick Standalone Document Scanner */}
      {state.session && (
        <DocumentScannerModal
          open={quickScannerOpen}
          defaultTitle={`Minh_chung_${today()}`}
          onAttach={(attachments) => {
            const targetModId = currentModule ? currentModule.id : 'mc';
            const draftRec: RecordItem = {
              id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
              ts: Date.now(),
              owner: state.session!.name,
              ...(targetModId === 'mc'
                ? {
                    ma: `MC-${String((state.data.mc?.length || 0) + 1).padStart(2, '0')}`,
                    ngay: today(),
                    ten: attachments[0]?.name.replace(/\.[^.]+$/, '') || 'Minh chứng quét ảnh',
                    nhom: 'Họp tổ chuyên môn',
                    nguoi: state.session!.name,
                    tt: 'Mới tạo',
                  }
                : {}),
              attachments,
            };
            setRecordModal({
              open: true,
              moduleId: targetModId,
              record: draftRec,
            });
            // Persist draft into module only when user presses "Lưu hồ sơ", so flag it as new
            setQuickScannerOpen(false);
            showToast(`Đã quét ${attachments.length} tệp — hoàn thiện thông tin rồi bấm Lưu hồ sơ`);
          }}
          onClose={() => setQuickScannerOpen(false)}
        />
      )}

      {/* Batch Academic Year Minutes Generator Modal */}
      {state.session && (
        <BatchMinutesModal
          open={batchMinutesOpen}
          defaultYear={(() => {
            const match = String(state.info.nam || '').match(/(20\d{2})/);
            return match ? Number(match[1]) : 2026;
          })()}
          defaultMemberCount={state.info.mem.length || 5}
          defaultDeptName={state.info.to}
          existingRecords={state.data.bb || []}
          ownerName={state.session.name}
          onGenerate={(newRecords, meta) => {
            setState((prev) => {
              const nextMem = [...prev.info.mem];
              let nextTt = prev.info.tt;
              if (meta.syncInfo) {
                if (meta.chutri) {
                  nextTt = meta.chutri;
                  if (
                    !nextMem.some(
                      (m) => m.ten.trim().toLowerCase() === meta.chutri.toLowerCase()
                    )
                  ) {
                    nextMem.push({
                      ten: meta.chutri,
                      cv: 'Tổ trưởng',
                      mon: '',
                      lopDay: '',
                      kiemNhiem: 'Tổ trưởng CM',
                      sdt: '',
                    });
                  }
                }
                if (
                  meta.thuky &&
                  !nextMem.some(
                    (m) => m.ten.trim().toLowerCase() === meta.thuky.toLowerCase()
                  )
                ) {
                  nextMem.push({
                    ten: meta.thuky,
                    cv: 'Thư ký',
                    mon: '',
                    lopDay: '',
                    kiemNhiem: 'Thư ký tổ chuyên môn',
                    sdt: '',
                  });
                }
              }

              return {
                ...prev,
                info: {
                  ...prev.info,
                  tt: nextTt,
                  mem: nextMem,
                },
                data: {
                  ...prev.data,
                  bb: [...(prev.data.bb || []), ...newRecords],
                },
              };
            });
            setBatchMinutesOpen(false);
            showToast(
              `Đã tạo thành công ${newRecords.length} biên bản họp tổ (Chủ trì: ${meta.chutri}, Thư ký: ${meta.thuky})`
            );
          }}
          onClose={() => setBatchMinutesOpen(false)}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        danger={confirmState.danger}
        confirmLabel="Xóa"
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed left-1/2 bottom-6 -translate-x-1/2 z-[60] px-4 py-2.5 text-xs font-medium shadow-lg pointer-events-none max-w-[90vw] text-center no-print"
          style={{
            backgroundColor: '#111827',
            color: '#f9fafb',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          {toast}
        </div>
      )}
    </>
  );
}
