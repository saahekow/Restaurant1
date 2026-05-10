import { Search, Filter, Mail, Phone } from "lucide-react";

const customers = [
  { name: "Sarah Johnson", email: "sarah@email.com", phone: "+233 24 123 4567", orders: 12, spent: "GH₵342.50", joined: "Jan 2026" },
  { name: "Mike Anderson", email: "mike@email.com", phone: "+233 20 234 5678", orders: 8, spent: "GH₵198.00", joined: "Dec 2025" },
  { name: "Emily Davis", email: "emily@email.com", phone: "+233 27 345 6789", orders: 15, spent: "GH₵487.00", joined: "Nov 2025" },
  { name: "David Wilson", email: "david@email.com", phone: "+233 24 456 7890", orders: 5, spent: "GH₵124.50", joined: "Feb 2026" },
  { name: "Lisa Brown", email: "lisa@email.com", phone: "+233 50 567 8901", orders: 22, spent: "GH₵678.00", joined: "Oct 2025" },
  { name: "James Taylor", email: "james@email.com", phone: "+233 26 678 9012", orders: 9, spent: "GH₵256.00", joined: "Jan 2026" },
];

const Customers = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Customers</h2>
          <p className="text-sm text-muted-foreground">Manage your customer database</p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">+ Add Customer</button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input placeholder="Search customers..." className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-card text-sm" />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground bg-card">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {customers.map((c) => (
          <div key={c.email} className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-sm font-bold text-primary">
                {c.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div>
                <p className="font-semibold text-foreground">{c.name}</p>
                <p className="text-xs text-muted-foreground">Joined {c.joined}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex items-center gap-2 text-muted-foreground"><Mail className="w-3.5 h-3.5" />{c.email}</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Phone className="w-3.5 h-3.5" />{c.phone}</div>
            </div>
            <div className="flex justify-between pt-3 border-t border-border text-sm">
              <div><span className="text-muted-foreground">Orders: </span><span className="font-semibold text-foreground">{c.orders}</span></div>
              <div><span className="text-muted-foreground">Spent: </span><span className="font-semibold text-primary">{c.spent}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Customers;
