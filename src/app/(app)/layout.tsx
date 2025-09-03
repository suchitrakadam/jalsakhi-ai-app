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
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons';
import { MessageCircle, FileText, BarChart2, History, Github, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { AuthGuard } from '@/components/auth-guard';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { signOutUser } = useAuth();

  const getPageTitle = () => {
    if (pathname.startsWith('/chat')) return 'Chat';
    if (pathname.startsWith('/reports')) return 'Report Generation';
    if (pathname.startsWith('/explore')) return 'Data Explorer';
    if (pathname.startsWith('/chat-history')) return 'Chat History';
    if (pathname.startsWith('/report-history')) return 'Report History';
    return 'JalSakhi AI';
  };

  return (
    <AuthGuard>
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
              <SidebarMenu>
                 <SidebarMenuItem>
                    <SidebarMenuButton onClick={signOutUser} tooltip="Sign Out">
                        <LogOut />
                        <span>Sign Out</span>
                    </SidebarMenuButton>
                 </SidebarMenuItem>
              </SidebarMenu>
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
    </AuthGuard>
  );
}
