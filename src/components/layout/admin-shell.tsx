
'use client';

import * as React from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
  SidebarProvider,
  SidebarInset,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  PlusCircle,
  Newspaper,
  User,
  LogOut,
  Feather,
  BookText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { transformGoogleDriveUrl } from '@/lib/utils';
import type { ProfileData } from '@/lib/profile';
import { Skeleton } from '../ui/skeleton';

async function fetchProfileData(): Promise<ProfileData | null> {
    const res = await fetch('/api/profile');
    if (!res.ok) return null;
    return res.json();
}


interface AdminShellProps {
  children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-muted/40">
        <AdminSidebar />
        <div className="flex flex-col flex-1">
          <AdminHeader />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AdminSidebar() {
  const { logout } = useAuth();
  const [profileData, setProfileData] = React.useState<ProfileData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
      async function loadProfile() {
          setLoading(true);
          const data = await fetchProfileData();
          setProfileData(data);
          setLoading(false);
      }
      loadProfile();
  }, []);

  return (
     <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="hidden md:flex flex-col"
    >
      <SidebarHeader>
        <Link href="/admin" className="flex items-center space-x-2 group">
            <Feather className="h-6 w-6 text-green-600 transition-transform duration-300 group-hover:rotate-[-15deg]" />
            <span className="font-serif text-xl font-semibold transition-opacity duration-200 group-data-[collapsible=icon]:opacity-0">Tulisan Tipis</span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="flex-1">
        <SidebarMenu>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarMenuItem>
              <AdminSidebarButton href="/admin" icon={LayoutDashboard} tooltip="Dasbor">
                Dasbor
              </AdminSidebarButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <AdminSidebarButton href="/admin/karya" icon={BookText} tooltip="Karya">
                Karya
              </AdminSidebarButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <AdminSidebarButton href="/admin/editor" icon={PlusCircle} tooltip="Tulisan Baru">
                Tulisan Baru
              </AdminSidebarButton>
            </SidebarMenuItem>
          </SidebarGroup>
          <SidebarSeparator />
          <SidebarGroup>
             <SidebarMenuItem>
              <AdminSidebarButton href="/tulisan" icon={Newspaper} tooltip="Lihat Situs">
                Lihat Situs
              </AdminSidebarButton>
            </SidebarMenuItem>
          </SidebarGroup>
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="flex-col !items-start gap-4">
         <div className="w-full h-px bg-border" />
         {loading || !profileData ? (
             <div className="flex items-center gap-3 w-full p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center">
                <Skeleton className="size-9 rounded-full group-data-[collapsible=icon]:size-8" />
                <div className='flex flex-col gap-2 overflow-hidden transition-opacity duration-200 group-data-[collapsible=icon]:opacity-0'>
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-12" />
                </div>
            </div>
         ) : (
            <div className="flex items-center gap-3 w-full p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center">
                    <Avatar className='size-9 group-data-[collapsible=icon]:size-8'>
                        <AvatarImage src={transformGoogleDriveUrl(profileData.imageUrl)} alt={profileData.name} />
                        <AvatarFallback>{profileData.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className='flex flex-col overflow-hidden transition-opacity duration-200 group-data-[collapsible=icon]:opacity-0'>
                        <p className='font-medium truncate text-sm'>{profileData.name}</p>
                        <p className='text-xs text-muted-foreground truncate'>Admin</p>
                    </div>
            </div>
         )}
          <SidebarMenu className='w-full'>
              <SidebarMenuItem>
                 <AdminSidebarButton href="/admin/profil" icon={User} tooltip="Profil">
                  Profil
                </AdminSidebarButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-[[data-sidebar=menu-action]]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 h-8 group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-2"
                >
                    <LogOut className="size-4 shrink-0" />
                    <span className="truncate transition-opacity duration-200 group-data-[collapsible=icon]:opacity-0">Logout</span>
                </button>
              </SidebarMenuItem>
          </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function AdminHeader() {
  const { open: sidebarOpen } = useSidebar();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
        <div className={cn(!sidebarOpen && "md:hidden")}>
             <SidebarTrigger />
        </div>
        {/* Placeholder for breadcrumbs or other header content */}
    </header>
  );
}


interface AdminSidebarButtonProps extends LinkProps {
    children: React.ReactNode;
    icon: React.ElementType;
    tooltip: string;
}

function AdminSidebarButton({ href, icon: Icon, tooltip, children, ...props }: AdminSidebarButtonProps) {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <SidebarMenuButton
            asChild
            isActive={isActive}
            tooltip={{
                children: tooltip,
                side: 'right',
                align: 'center',
            }}
        >
            <Link href={href} {...props}>
                <Icon />
                <span className="transition-opacity duration-200 group-data-[collapsible=icon]:opacity-0">{children}</span>
            </Link>
        </SidebarMenuButton>
    )
}
