import {
  Banknote, Bell, ChartColumn, Building2, CalendarCheck, CircleHelp, ClipboardList, FilePlus2, FileText, Gift, Home, LayoutDashboard, Mail,
  MessageSquareWarning, Settings, Star, UserRound, Users,
} from 'lucide-react'

export const ROLES = {
  admin: {
    label: 'Admin',
    home: '/admin',
    defaultUser: null,
    nav: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/workers', label: 'Workers', icon: Users },
      { to: '/admin/companies', label: 'Companies', icon: Building2 },
      { to: '/admin/requirements', label: 'Requirements', icon: ClipboardList },
      { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
      { to: '/admin/invoices', label: 'Invoicing', icon: FileText },
      { to: '/admin/payouts', label: 'Payouts', icon: Banknote },
      { to: '/admin/complaints', label: 'Complaints', icon: MessageSquareWarning },
      { to: '/admin/enquiries', label: 'Enquiries', icon: Mail },
      { to: '/admin/reports', label: 'Reports', icon: ChartColumn },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
  company: {
    label: 'Company',
    home: '/company',
    defaultUser: 'C01',
    nav: [
      { to: '/company', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/company/post', label: 'Post requirement', icon: FilePlus2 },
      { to: '/company/requirements', label: 'My requirements', icon: ClipboardList },
      { to: '/company/attendance', label: 'Attendance', icon: CalendarCheck },
      { to: '/company/invoices', label: 'Invoices', icon: FileText },
      { to: '/company/feedback', label: 'Feedback', icon: Star },
    ],
  },
  worker: {
    label: 'Worker',
    home: '/worker',
    defaultUser: 'W001',
    nav: [
      { to: '/worker', key: 'home', short: 'home', icon: Home, end: true },
      { to: '/worker/offers', key: 'jobOffers', short: 'offers', icon: Gift },
      { to: '/worker/attendance', key: 'attendance', short: 'days', icon: CalendarCheck },
      { to: '/worker/earnings', key: 'earningsNav', short: 'pay', icon: Banknote },
      { to: '/worker/help', key: 'help', short: 'help', icon: CircleHelp },
      { to: '/worker/profile', key: 'profile', short: 'profile', icon: UserRound },
      { to: '/worker/notifications', key: 'notifications', icon: Bell },
    ],
  },
}
