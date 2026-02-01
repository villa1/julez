import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminBottomNav from '@/components/admin/AdminBottomNav';

const AdminDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleMenuToggle = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <AdminSidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      <div className="lg:pl-72">
        <AdminHeader onMenuClick={handleMenuToggle} />
        {/* Added pb-20 for mobile bottom nav spacing */}
        <main className="p-4 lg:p-8 pb-20 lg:pb-8">
          <Outlet />
        </main>
      </div>
      {/* Mobile-only bottom navigation for admin */}
      <AdminBottomNav />
    </div>
  );
};

export default AdminDashboard;
