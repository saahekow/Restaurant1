import { Mail, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const staff = [
  { name: "Chef Marco", role: "Head Chef", email: "marco@restaurant.com", phone: "+233 24 111 2222", status: "Active", shift: "Morning" },
  { name: "Ama Mensah", role: "Sous Chef", email: "ama@restaurant.com", phone: "+233 20 333 4444", status: "Active", shift: "Morning" },
  { name: "Kwame Asante", role: "Waiter", email: "kwame@restaurant.com", phone: "+233 27 555 6666", status: "Active", shift: "Evening" },
  { name: "Abena Osei", role: "Waitress", email: "abena@restaurant.com", phone: "+233 24 777 8888", status: "On Leave", shift: "—" },
  { name: "Kofi Darko", role: "Bartender", email: "kofi@restaurant.com", phone: "+233 50 999 0000", status: "Active", shift: "Evening" },
  { name: "Efua Boateng", role: "Manager", email: "efua@restaurant.com", phone: "+233 26 222 3333", status: "Active", shift: "Full Day" },
];

const statusStyles: Record<string, string> = {
  Active: "text-success bg-success/10",
  "On Leave": "text-warning bg-warning/10",
  Inactive: "text-destructive bg-destructive/10",
};

const Staff = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Staff</h2>
          <p className="text-sm text-muted-foreground">Manage your team members and schedules</p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">+ Add Staff</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {staff.map((s) => (
          <div key={s.email} className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-sm font-bold text-primary">
                  {s.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.role}</p>
                </div>
              </div>
              <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", statusStyles[s.status])}>{s.status}</span>
            </div>
            <div className="space-y-1.5 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" />{s.email}</div>
              <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" />{s.phone}</div>
            </div>
            <div className="mt-3 pt-3 border-t border-border text-sm">
              <span className="text-muted-foreground">Shift: </span>
              <span className="font-medium text-foreground">{s.shift}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Staff;
