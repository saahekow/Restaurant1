import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import RightPanel from "@/components/dashboard/RightPanel";
import { Outlet } from "react-router-dom";

const DashboardLayout = ({ children }: { children?: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen bg-background w-full">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <Header />
        <div className="px-6 pb-6">
          {children}
          <Outlet />
        </div>
      </main>
      <RightPanel />
    </div>
  );
};

export default DashboardLayout;
