'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  MessageSquare,
  Settings,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  School,
  LogOut,
  Bell,
  ShieldCheck,
  Search,
  Calendar,
  BookOpen,
  ClipboardList,
  PieChart,
  UserCheck,
  CreditCard,
  FileText,
  Smartphone,
  Plus,
  Briefcase,
  HeartHandshake
} from 'lucide-react';
import { GlobalSearch } from '@/components/admin/layout/GlobalSearch';
import { useApi } from '@/lib/hooks/useApi';
import { useSchool } from '@/lib/hooks/useSchool';
import { useAuth } from '@/lib/hooks/useAuth';
import { SchoolProvider, useSchoolContext } from '@/components/context/SchoolContext';
import { normalizeSchoolTheme, getSchoolOnPrimary } from '@/lib/utils/school-theme';
import { SchoolAPI, Term } from '@/lib/api/school-api';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  active?: boolean;
}

const SidebarItem = ({ href, icon: Icon, label, active }: SidebarItemProps) => (
  <Link
    href={href}
    className={cn(
      "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group",
      active
        ? "bg-school-primary text-school-on-primary shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    )}
  >
    <Icon className={cn("w-4 h-4", active ? "text-school-on-primary" : "text-slate-400 group-hover:text-slate-600")} />
    <span className="text-sm font-semibold tracking-tight">{label}</span>
  </Link>
);

const NavSection = ({ label, children, defaultOpen = true }: { label: string; children: React.ReactNode; defaultOpen?: boolean }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] hover:text-slate-600 transition-colors"
      >
        {label}
        <ChevronDown className={cn("w-3 h-3 transition-transform", !isOpen && "-rotate-90")} />
      </button>
      {isOpen && <div className="space-y-0.5">{children}</div>}
    </div>
  );
};

export default function AdminDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ schoolSlug: string }>;
}) {
  const { schoolSlug } = use(params);
  const pathname = usePathname();

  // Conditionally skip token fetch for communications page as requested
  const isCommunicationsPage = pathname?.includes('/communications');
  useApi({ skipToken: isCommunicationsPage });

  const { schoolId, schoolData, isLoading: isSchoolLoading, error } = useSchool(schoolSlug);
  const { user, isLoading: authLoading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const isLoading = isSchoolLoading || authLoading;

  // Resolve authenticated user profile details
  const userName =
    user?.name ||
    (user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : null) ||
    user?.nickname ||
    (user?.email ? user.email.split('@')[0] : null) ||
    'Admin';

  const userEmail = user?.email || '';

  const userInitials = userName
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'A';

  const rawRoles = user?.roles || user?.['https://shobackend/roles'] || user?.role || [];
  const userRolesList: string[] = Array.isArray(rawRoles)
    ? rawRoles
    : typeof rawRoles === 'string'
    ? [rawRoles]
    : [];

  const formattedRoleString = userRolesList.length > 0
    ? userRolesList.map(r => r.charAt(0).toUpperCase() + r.slice(1)).join(' / ')
    : 'Admin';

  // Active Branding Tokens (theme comes from the school matched by the URL slug)
  const schoolTheme = normalizeSchoolTheme(schoolData?.theme);

  const themeVars = {
    '--school-primary': schoolTheme.value,
    '--school-on-primary': getSchoolOnPrimary(schoolTheme.value),
    '--school-primary-hover': 'color-mix(in srgb, var(--school-primary), black 12%)',
    '--school-primary-light': 'color-mix(in srgb, var(--school-primary), white 90%)',
    '--school-secondary': 'color-mix(in srgb, var(--school-primary), white 30%)',
    '--school-radius': '0.75rem',
  } as React.CSSProperties;

  const managementHub = [
    { href: `/admin/${schoolSlug}`, icon: LayoutDashboard, label: 'Dashboard' },
    { href: `/admin/${schoolSlug}/learners`, icon: Users, label: 'Learners' },
    { href: `/admin/${schoolSlug}/teachers`, icon: Briefcase, label: 'Teachers' },
    { href: `/admin/${schoolSlug}/parents`, icon: HeartHandshake, label: 'Parents' },
    { href: `/admin/${schoolSlug}/communications`, icon: MessageSquare, label: 'Communications' },
    { href: `/admin/${schoolSlug}/finance`, icon: CreditCard, label: 'Finance' },
    { href: `/admin/${schoolSlug}/reports`, icon: FileText, label: 'Reports' },
    { href: `/admin/${schoolSlug}/settings`, icon: Settings, label: 'Settings' },
  ];

  const academicModules = [
    { href: `/admin/${schoolSlug}/grades`, icon: GraduationCap, label: 'Grades' },
    { href: `/admin/${schoolSlug}/classes`, icon: School, label: 'Classes' },
    { href: `/admin/${schoolSlug}/subjects`, icon: BookOpen, label: 'Subjects' },
    { href: `/admin/${schoolSlug}/attendance`, icon: Calendar, label: 'Attendance' },
    { href: `/admin/${schoolSlug}/assessments`, icon: ClipboardList, label: 'Assessments' },
    { href: `/admin/${schoolSlug}/timetable`, icon: Calendar, label: 'Timetable' },
    { href: `/admin/${schoolSlug}/analytics`, icon: PieChart, label: 'Analytics' },
  ];

  // Source of truth for school name is backend schoolData
  const displayName =
    schoolData?.schoolName ||
    schoolData?.name ||
    schoolData?.school_name ||
    schoolSlug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

  // Breadcrumb generation based on pathname
  const pathSegments = pathname.split('/').filter(Boolean);

  const breadcrumbs = [
    { label: displayName, href: `/admin/${schoolSlug}` },
    { label: 'Dashboard', href: `/admin/${schoolSlug}` },
    ...pathSegments.slice(2).map((segment, idx) => ({
      label: segment.charAt(0).toUpperCase() + segment.slice(1),
      href: `/${pathSegments.slice(0, idx + 3).join('/')}`
    }))
  ].filter((crumb, index, self) =>
    index === self.findIndex((t) => t.label === crumb.label)
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-school-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 font-bold tracking-tight">Resolving School Context...</p>
        </div>
      </div>
    );
  }

  if (error || !schoolId) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-10 text-center">
          <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <School className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">School Not Found</h2>
          <p className="text-slate-500 mb-8 font-medium">
            We couldn't resolve a school for <span className="text-slate-900 font-bold italic">"{schoolSlug}"</span>. Please check the URL or contact support.
          </p>
          <Link
            href="/admin"
            className="block w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <SchoolProvider initialSchool={schoolData}>
      <AdminDashboardLayoutContent
        schoolSlug={schoolSlug}
        schoolId={schoolId}
        displayName={displayName}
        themeVars={themeVars}
        pathname={pathname}
        userName={userName}
        userEmail={userEmail}
        userInitials={userInitials}
        userRolesList={userRolesList}
        formattedRoleString={formattedRoleString}
        managementHub={managementHub}
        academicModules={academicModules}
        breadcrumbs={breadcrumbs}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      >
        {children}
      </AdminDashboardLayoutContent>
    </SchoolProvider>
  );
}

function AdminDashboardLayoutContent({
  children,
  schoolSlug,
  schoolId,
  displayName,
  themeVars,
  pathname,
  userName,
  userEmail,
  userInitials,
  userRolesList,
  formattedRoleString,
  managementHub,
  academicModules,
  breadcrumbs,
  isSidebarOpen,
  setIsSidebarOpen,
}: {
  children: React.ReactNode;
  schoolSlug: string;
  schoolId: string;
  displayName: string;
  themeVars: React.CSSProperties;
  pathname: string;
  userName: string;
  userEmail: string;
  userInitials: string;
  userRolesList: string[];
  formattedRoleString: string;
  managementHub: any[];
  academicModules: any[];
  breadcrumbs: any[];
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}) {
  const {
    selectedAcademicYear,
    setSelectedAcademicYear,
    currentTerm,
    setCurrentTerm,
    termsList,
    setTermsList
  } = useSchoolContext();

  const [availableYears, setAvailableYears] = useState<string[]>([]);

  useEffect(() => {
    if (!schoolId) return;

    let isMounted = true;
    async function loadTermsAndYear() {
      try {
        const [currentInfo, terms] = await Promise.all([
          SchoolAPI.getCurrentTerm(schoolId),
          SchoolAPI.getTerms(schoolId)
        ]);

        if (!isMounted) return;

        setCurrentTerm(currentInfo.current_term);
        setTermsList(terms);

        const fallbackYear = new Date().getFullYear().toString();
        const realCurrentYear = currentInfo.current_academic_year || fallbackYear;

        // Collect distinct academic years from terms list
        const yearsSet = new Set<string>();
        terms.forEach(t => {
          if (t.academic_year) yearsSet.add(String(t.academic_year));
        });
        yearsSet.add(realCurrentYear);

        const sortedYears = Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
        setAvailableYears(sortedYears);

        // Default-select the real current_academic_year if not already set or invalid
        if (!selectedAcademicYear || !yearsSet.has(selectedAcademicYear)) {
          setSelectedAcademicYear(realCurrentYear);
        }
      } catch (err) {
        console.error("Failed to load terms/academic year in layout:", err);
        const fallbackYear = new Date().getFullYear().toString();
        setAvailableYears([fallbackYear]);
        setSelectedAcademicYear(fallbackYear);
      }
    }

    loadTermsAndYear();

    return () => {
      isMounted = false;
    };
  }, [schoolId]);

  return (
    <div style={themeVars} className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-50 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Header Block */}
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-school-primary flex items-center justify-center text-school-on-primary shadow-lg shadow-school-primary/20">
              <School className="w-6 h-6" />
            </div>
            <div className="overflow-hidden">
              <h1 className="font-bold text-slate-900 truncate tracking-tight">
                {displayName}
              </h1>
              <p className="text-[10px] uppercase font-bold text-school-primary tracking-widest">
                Admin Portal
              </p>
            </div>
            <button
              className="lg:hidden ml-auto p-2 text-slate-400 hover:text-slate-600"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-6">
            <NavSection label="Management Hub">
              {managementHub.map((item) => (
                <SidebarItem
                  key={item.href}
                  {...item}
                  active={pathname === item.href}
                />
              ))}
            </NavSection>

            <NavSection label="Academic Modules">
              {academicModules.map((item) => (
                <SidebarItem
                  key={item.href}
                  {...item}
                  active={pathname === item.href}
                />
              ))}
            </NavSection>
          </nav>

          {/* Footer Profile Segment */}
          <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-school-primary/20 flex items-center justify-center text-school-primary font-bold text-sm">
                  {userInitials}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-slate-900 truncate">{userName}</p>
                  <p className="text-xs text-slate-500 truncate">{userEmail || 'No email available'}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                {userRolesList.length > 0 ? (
                  userRolesList.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-school-primary/10 text-school-primary border border-school-primary/20 uppercase"
                    >
                      {role}
                    </span>
                  ))
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-school-primary/10 text-school-primary border border-school-primary/20 uppercase">
                    ADMIN
                  </span>
                )}
              </div>

              <a
                href="/api/auth/logout"
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-100"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </a>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header / Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Dynamic Breadcrumb */}
            <nav className="hidden md:flex items-center gap-2 text-sm">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb.href}-${crumb.label}`}>
                  {idx > 0 && <ChevronRight className="w-4 h-4 text-slate-400" />}
                  <Link
                    href={crumb.href}
                    className={cn(
                      "transition-colors",
                      idx === breadcrumbs.length - 1
                        ? "text-slate-900 font-bold"
                        : "text-slate-500 hover:text-school-primary"
                    )}
                  >
                    {crumb.label}
                  </Link>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            {/* Academic Year & Active Term Selector Header Area */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedAcademicYear}
                onChange={(e) => setSelectedAcademicYear(e.target.value)}
                className="bg-transparent text-[11px] font-bold text-slate-600 outline-none cursor-pointer"
              >
                {(availableYears.length > 0 ? availableYears : [selectedAcademicYear || new Date().getFullYear().toString()]).map(year => (
                  <option key={year} value={year}>
                    {year} Academic Year
                  </option>
                ))}
              </select>
              {currentTerm && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-school-primary/10 text-school-primary border border-school-primary/20">
                  {currentTerm.name || `Term ${currentTerm.term_number}`}
                </span>
              )}
            </div>

            <div className="hidden sm:block">
              <GlobalSearch schoolId={schoolId || schoolSlug} schoolSlug={schoolSlug} />
            </div>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-[1px] bg-slate-200 mx-1 hidden sm:block"></div>
            <div className="flex items-center gap-2 pl-2">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-xs font-bold text-slate-900">{userName}</span>
                <span className="text-[10px] text-slate-500 font-medium">{formattedRoleString}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold">
                {userInitials}
              </div>
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
