import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { UploadQueueProvider } from "@/contexts/UploadQueueContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import AnimatedRoutes from "@/components/layout/AnimatedRoutes";
import WhatsAppButton from "./components/WhatsAppButton";
import MobileBottomNav from "./components/layout/MobileBottomNav";
import MainSidebar from "./components/layout/MainSidebar";
import { UploadQueuePanel } from "./components/upload-queue";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <UploadQueueProvider>
          <SidebarProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AnimatedRoutes />
              <WhatsAppButton />
              <MobileBottomNav />
              <MainSidebar />
              <UploadQueuePanel />
            </BrowserRouter>
          </SidebarProvider>
        </UploadQueueProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
