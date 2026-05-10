import StatsCards from "@/components/dashboard/StatsCards";
import RevenueChart from "@/components/dashboard/RevenueChart";
import WeeklyOrdersChart from "@/components/dashboard/WeeklyOrdersChart";
import TopCategories from "@/components/dashboard/TopCategories";
import OrderTypesDistribution from "@/components/dashboard/OrderTypesDistribution";
import RecentOrders from "@/components/dashboard/RecentOrders";

const DashboardHome = () => {
  return (
    <div className="space-y-4">
      <StatsCards />
      <div className="grid grid-cols-2 gap-4">
        <RevenueChart />
        <WeeklyOrdersChart />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <TopCategories />
        <OrderTypesDistribution />
      </div>
      <RecentOrders />
    </div>
  );
};

export default DashboardHome;
