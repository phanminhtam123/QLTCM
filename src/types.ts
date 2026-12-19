export type UserRole = 'leader' | 'member';

export type AccentKey =
  | 'blue'
  | 'green'
  | 'violet'
  | 'orange'
  | 'teal'
  | 'rose'
  | 'indigo'
  | 'slate';

export type ThemeMode = 'auto' | 'light' | 'dark';
export type ViewMode = 'table' | 'card';
export type LayoutMode = 'sidebar' | 'compact' | 'topbar';
export type SidebarStyle = 'accent' | 'surface' | 'dark';
export type FontFamilyKey = 'be-vietnam' | 'jakarta' | 'serif';
export type FontSizeKey = 'sm' | 'md' | 'lg';
export type DensityKey = 'comfortable' | 'compact';
export type RadiusKey = 'sharp' | 'default' | 'soft';

export interface Member {
  ten: string;
  cv: string;
  mon: string;
  lopDay: string;
  kiemNhiem: string;
  sdt: string;
}

export interface DeptInfo {
  truong: string;
  nam: string;
  to: string;
  tt: string;
  tp: string;
  email: string;
  sdt: string;
  lopChung: string;
  knChung: string;
  mem: Member[];
}

export interface AuthConfig {
  requirePin: boolean;
  leaderPin: string;
  memberPin: string;
}

export interface Session {
  role: UserRole;
  name: string;
  loggedInAt: number;
}

export interface UIPrefs {
  ac: AccentKey;
  mode: ThemeMode;
  view: ViewMode;
  layout: LayoutMode;
  sidebarStyle: SidebarStyle;
  font: FontFamilyKey;
  fontSize: FontSizeKey;
  density: DensityKey;
  radius: RadiusKey;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'file' | 'link';
  mime?: string;
  size?: number;
  dataUrl?: string;
  url?: string;
  note?: string;
  addedAt: number;
}

export interface RecordItem {
  id: string;
  ts: number;
  updatedAt?: number;
  owner?: string;
  attachments?: Attachment[];
  [key: string]: string | number | Attachment[] | undefined;
}

export interface AppState {
  info: DeptInfo;
  data: Record<string, RecordItem[]>;
  ui: UIPrefs;
  auth: AuthConfig;
  session: Session | null;
}

export type FieldType = 'txt' | 'wide' | 'date' | 'num' | 'sel' | 'area' | 'mem' | 'lop';

export interface FieldDef {
  k: string;
  l: string;
  t: FieldType;
  o?: string[];
  d?: 'today' | '@tt' | '@me';
  ph?: string;
}

export type ColumnDef = string | [string, (r: RecordItem) => string];

export interface ModuleDef {
  id: string;
  t: string;
  shortT: string;
  g: string;
  iconKey:
    | 'users'
    | 'fileText'
    | 'paperclip'
    | 'calendarCheck'
    | 'lightbulb'
    | 'clipboard'
    | 'barChart'
    | 'graduationCap'
    | 'award'
    | 'eye'
    | 'puzzle'
    | 'folder';
  ownerField?: string;
  filterField?: string;
  printable?: 'minutes' | 'plan' | 'generic';
  ti: (r: RecordItem) => string;
  f: FieldDef[];
  c: ColumnDef[];
}

export type RouteId = 'home' | 'info' | string;
