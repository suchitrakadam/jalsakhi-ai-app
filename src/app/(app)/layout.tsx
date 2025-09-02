'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons';
import { MessageCircle, FileText, BarChart2, History, LogOut, Github } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router, isClient]);

  const getPageTitle = () => {
    if (pathname.startsWith('/chat')) return 'Chat';
    if (pathname.startsWith('/reports')) return 'Report Generation';
    if (pathname.startsWith('/explore')) return 'Data Explorer';
    if (pathname.startsWith('/chat-history')) return 'Chat History';
    if (pathname.startsWith('/report-history')) return 'Report History';
    return 'JalSakhi AI';
  };
  
  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-4">
            <Logo className="w-12 h-12 text-primary animate-pulse" />
            <p className="text-lg font-semibold">Loading JalSakhi AI...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-headline font-black">JalSakhi AI</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/chat')} tooltip="Chat">
                <Link href="/chat">
                  <MessageCircle />
                  <span>Chat with AI</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/reports')} tooltip="Reports">
                <Link href="/reports">
                  <FileText />
                  <span>Generate Report</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/explore')} tooltip="Explorer">
                <Link href="/explore">
                  <BarChart2 />
                  <span>Data Explorer</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/chat-history')} tooltip="Chat History">
                <Link href="/chat-history">
                  <History />
                  <span>Chat History</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/report-history')} tooltip="Report History">
                <Link href="/report-history">
                  <History />
                  <span>Report History</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className='p-4 flex flex-col gap-4'>
            <div className="border-t border-sidebar-border pt-4 flex flex-col gap-2">
                <div className="flex items-center gap-3 px-2">
                    <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
                            {user.email ? user.email[0].toUpperCase() : 'U'}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-medium text-sidebar-foreground truncate">
                            {user.email}
                        </span>
                        <Button variant="link" size="sm" className="h-auto p-0 justify-start text-sidebar-foreground/70 hover:text-sidebar-primary" onClick={handleLogout}>
                            <LogOut className="mr-1 h-3 w-3" />
                            Sign out
                        </Button>
                    </div>
                </div>
            </div>
            <Button variant="outline" asChild>
                <a href="https://github.com/FirebaseExtended/ai-apps" target="_blank" rel="noopener noreferrer">
                    <Github />
                    <span>View on GitHub</span>
                </a>
            </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b bg-card sm:p-6">
          <SidebarTrigger className="md:hidden" />
          <h2 className="text-2xl font-bold font-headline capitalize">
            {getPageTitle()}
          </h2>
          <div className="w-8">{/* Placeholder */}</div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
