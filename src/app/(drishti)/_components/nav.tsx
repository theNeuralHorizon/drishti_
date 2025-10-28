'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquareQuote,
  LocateFixed,
  ScanSearch,
  Users,
  ShieldAlert,
} from 'lucide-react';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const navItems = [
  {
    href: '/dashboard',
    icon: LayoutDashboard,
    label: 'Dashboard',
  },
  {
    href: '/summaries',
    icon: MessageSquareQuote,
    label: 'Summaries',
  },
  {
    href: '/dispatch',
    icon: LocateFixed,
    label: 'Resource Dispatch',
  },
  {
    href: '/anomaly-detection',
    icon: ScanSearch,
    label: 'Anomaly Detection',
  },
  {
    href: '/lost-and-found',
    icon: Users,
    label: 'Lost & Found',
  },
  {
    href: '/threat-assessment',
    icon: ShieldAlert,
    label: 'Threat Assessment',
  },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href} passHref>
            <SidebarMenuButton
              as="a"
              isActive={pathname === item.href}
              className={cn(
                'justify-start',
                pathname === item.href &&
                  'bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary'
              )}
              tooltip={item.label}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
