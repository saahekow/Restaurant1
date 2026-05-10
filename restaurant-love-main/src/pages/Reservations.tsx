import { CalendarClock, Users, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const reservations = [
  { id: "R-001", guest: "Sarah Johnson", date: "Feb 26, 2026", time: "7:00 PM", party: 4, table: "T-12", status: "Confirmed" },
  { id: "R-002", guest: "Mike Anderson", date: "Feb 26, 2026", time: "7:30 PM", party: 2, table: "T-05", status: "Confirmed" },
  { id: "R-003", guest: "Emily Davis", date: "Feb 26, 2026", time: "8:00 PM", party: 6, table: "T-08", status: "Pending" },
  { id: "R-004", guest: "David Wilson", date: "Feb 27, 2026", time: "6:30 PM", party: 3, table: "T-03", status: "Confirmed" },
  { id: "R-005", guest: "Lisa Brown", date: "Feb 27, 2026", time: "7:00 PM", party: 8, table: "T-15", status: "Pending" },
  { id: "R-006", guest: "James Taylor", date: "Feb 27, 2026", time: "8:30 PM", party: 2, table: "T-01", status: "Cancelled" },
];

const statusStyles: Record<string, string> = {
  Confirmed: "text-success bg-success/10",
  Pending: "text-warning bg-warning/10",
  Cancelled: "text-destructive bg-destructive/10",
};

const Reservations = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reservations</h2>
          <p className="text-sm text-muted-foreground">Manage table reservations and bookings</p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">+ New Reservation</button>
      </div>

      <div className="flex gap-4">
        <div className="bg-card rounded-xl border border-border p-4 flex-1 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><CalendarClock className="w-5 h-5 text-accent-foreground" /></div>
          <div><p className="text-sm text-muted-foreground">Today</p><p className="text-xl font-bold text-foreground">3</p></div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex-1 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><Users className="w-5 h-5 text-accent-foreground" /></div>
          <div><p className="text-sm text-muted-foreground">Total Guests</p><p className="text-xl font-bold text-foreground">25</p></div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex-1 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><Clock className="w-5 h-5 text-accent-foreground" /></div>
          <div><p className="text-sm text-muted-foreground">Pending</p><p className="text-xl font-bold text-warning">2</p></div>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="text-left p-4 font-medium text-muted-foreground">ID</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Guest</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Time</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Party Size</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Table</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                <td className="p-4 font-semibold text-foreground">{r.id}</td>
                <td className="p-4 text-foreground">{r.guest}</td>
                <td className="p-4 text-muted-foreground">{r.date}</td>
                <td className="p-4 text-muted-foreground">{r.time}</td>
                <td className="p-4 text-foreground">{r.party}</td>
                <td className="p-4 text-muted-foreground">{r.table}</td>
                <td className="p-4"><span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", statusStyles[r.status])}>{r.status}</span></td>
                <td className="p-4"><button className="text-primary font-medium hover:underline text-sm">Manage</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reservations;
