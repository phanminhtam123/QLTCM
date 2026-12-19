import { AppState, Member, ModuleDef, RecordItem } from '../types';
import { getFieldLabel } from '../config/modules';

export const STORAGE_KEY = 'qlcm.v1';

export const DEFAULT_STATE: AppState = {
  info: {
    truong: '',
    nam: '2026–2027',
    to: '',
    tt: '',
    tp: '',
    email: '',
    sdt: '',
    lopChung: '',
    knChung: '',
    mem: [],
  },
  data: {},
  ui: {
    ac: 'blue',
    mode: 'auto',
    view: 'table',
    layout: 'sidebar',
    sidebarStyle: 'accent',
    font: 'be-vietnam',
    fontSize: 'md',
    density: 'comfortable',
    radius: 'default',
  },
  auth: {
    requirePin: false,
    leaderPin: '1234',
    memberPin: '0000',
  },
  session: null,
};

function normalizeMember(raw: Partial<Member>): Member {
  return {
    ten: String(raw.ten ?? ''),
    cv: String(raw.cv ?? ''),
    mon: String(raw.mon ?? ''),
    lopDay: String(raw.lopDay ?? ''),
    kiemNhiem: String(raw.kiemNhiem ?? ''),
    sdt: String(raw.sdt ?? ''),
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const mem = Array.isArray(parsed.info?.mem) ? parsed.info!.mem.map(normalizeMember) : [];
    return {
      info: {
        ...DEFAULT_STATE.info,
        ...(parsed.info || {}),
        mem,
      },
      data: parsed.data && typeof parsed.data === 'object' ? parsed.data : {},
      ui: {
        ...DEFAULT_STATE.ui,
        ...(parsed.ui || {}),
      },
      auth: {
        ...DEFAULT_STATE.auth,
        ...(parsed.auth || {}),
      },
      session: parsed.session ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isSafeHttpUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getMemberNames(state: AppState): string[] {
  const set = new Set<string>();
  if (state.info.tt?.trim()) set.add(state.info.tt.trim());
  if (state.info.tp?.trim()) set.add(state.info.tp.trim());
  state.info.mem.forEach((m) => {
    if (m.ten?.trim()) set.add(m.ten.trim());
  });
  return Array.from(set);
}

export function getClassList(state: AppState): string[] {
  const set = new Set<string>();
  const addSplit = (val?: string) => {
    if (!val) return;
    val
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((s) => set.add(s));
  };
  addSplit(state.info.lopChung);
  state.info.mem.forEach((m) => addSplit(m.lopDay));
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
}

export function exportModuleCSV(module: ModuleDef, rows: RecordItem[]): void {
  const headers = module.c.map((col) => getFieldLabel(module, col));
  const csvEscape = (v: unknown) => {
    const s = String(v ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const lines = [
    headers.map(csvEscape).join(','),
    ...rows.map((r) =>
      module.c
        .map((col) => {
          const val = typeof col === 'string' ? r[col] : col[1](r);
          return csvEscape(val);
        })
        .join(',')
    ),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${module.id}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportJSONBackup(state: AppState): void {
  const payload = {
    info: state.info,
    data: state.data,
    ui: state.ui,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `qlcm_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function canEditRecord(
  role: 'leader' | 'member',
  userName: string,
  module: ModuleDef,
  record: RecordItem
): boolean {
  if (role === 'leader') return true;
  const me = userName.trim().toLowerCase();
  if (!me) return false;
  const recOwner = String(record.owner || '').trim().toLowerCase();
  if (recOwner && recOwner === me) return true;
  if (module.ownerField) {
    const fieldVal = String(record[module.ownerField] || '').trim().toLowerCase();
    if (fieldVal && fieldVal === me) return true;
  }
  return false;
}
