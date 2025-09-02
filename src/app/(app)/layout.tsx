'use client';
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
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons';
import { MessageCircle, FileText, BarChart2, History, Github, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  const getPageTitle = () => {
    if (pathname.startsWith('/chat')) return 'Chat';
    if (pathname.startsWith('/reports')) return 'Report Generation';
    if (pathname.startsWith('/explore')) return 'Data Explorer';
    if (pathname.startsWith('/chat-history')) return 'Chat History';
    if (pathname.startsWith('/report-history')) return 'Report History';
    return 'JalSakhi AI';
  };
  
  const getInitials = (email: string | null | undefined) => {
    if (!email) return '?';
    return email.charAt(0).toUpperCase();
  };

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
        <SidebarFooter className='p-2 flex flex-col gap-2'>
           <SidebarGroup>
                <SidebarGroupLabel>Profile</SidebarGroupLabel>
                 {loading ? (
                    <div className="flex items-center gap-2 p-2">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                ) : user ? (
                    <div className="flex items-center justify-between p-2">
                         <div className="flex items-center gap-2 truncate">
                            <Avatar className="w-8 h-8">
                                <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium truncate">{user.email}</span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={logout}>
                            <LogOut />
                        </Button>
                    </div>
                ) : null}
            </SidebarGroup>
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
