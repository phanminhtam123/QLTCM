import {
  Award,
  BarChart3,
  CalendarCheck,
  ClipboardList,
  Eye,
  FileText,
  FolderOpen,
  GraduationCap,
  Lightbulb,
  Paperclip,
  Puzzle,
  Users,
} from 'lucide-react';
import { ModuleDef } from '../types';

export function ModuleIcon({
  iconKey,
  className = 'w-4 h-4',
}: {
  iconKey: ModuleDef['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'users':
      return <Users className={className} />;
    case 'fileText':
      return <FileText className={className} />;
    case 'paperclip':
      return <Paperclip className={className} />;
    case 'calendarCheck':
      return <CalendarCheck className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'clipboard':
      return <ClipboardList className={className} />;
    case 'barChart':
      return <BarChart3 className={className} />;
    case 'graduationCap':
      return <GraduationCap className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'eye':
      return <Eye className={className} />;
    case 'puzzle':
      return <Puzzle className={className} />;
    case 'folder':
      return <FolderOpen className={className} />;
  }
}
