import { useEffect, useState } from "react";
import { Mail, Phone, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  createStaffMember,
  fetchStaffMembers,
  StaffMemberRecord,
  statusTone,
} from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const initialForm = {
  full_name: "",
  role: "",
  email: "",
  phone: "",
  status: "active",
  shift: "",
};

const Staff = () => {
  const [staff, setStaff] = useState<StaffMemberRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const { toast } = useToast();

  useEffect(() => {
    loadStaff();
  }, []);

  async function loadStaff() {
    try {
      setLoading(true);
      setStaff(await fetchStaffMembers());
    } catch (error) {
      console.error("Error loading staff:", error);
      toast({
        title: "Staff unavailable",
        description: "Could not load staff_members from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateStaff(event: React.FormEvent) {
    event.preventDefault();

    try {
      await createStaffMember({
        full_name: formData.full_name.trim(),
        role: formData.role.trim(),
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        status: formData.status,
        shift: formData.shift.trim() || null,
      });

      toast({
        title: "Staff member added",
        description: "The team record was saved to Supabase.",
      });

      setFormData(initialForm);
      setShowAddModal(false);
      await loadStaff();
    } catch (error) {
      console.error("Error creating staff member:", error);
      toast({
        title: "Save failed",
        description: "The staff member could not be created.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Staff</h2>
          <p className="text-sm text-muted-foreground">Manage team members from your database.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Staff
        </button>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-lg bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">Add Staff Member</h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="grid gap-4 md:grid-cols-2">
              <input
                required
                placeholder="Full name"
                value={formData.full_name}
                onChange={(event) => setFormData((current) => ({ ...current, full_name: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                required
                placeholder="Role"
                value={formData.role}
                onChange={(event) => setFormData((current) => ({ ...current, role: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                placeholder="Phone"
                value={formData.phone}
                onChange={(event) => setFormData((current) => ({ ...current, phone: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <select
                value={formData.status}
                onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              >
                <option value="active">Active</option>
                <option value="on leave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>
              <input
                placeholder="Shift"
                value={formData.shift}
                onChange={(event) => setFormData((current) => ({ ...current, shift: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />

              <button className="rounded-lg bg-primary py-2 font-medium text-primary-foreground md:col-span-2">
                Save Staff Member
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          Loading staff...
        </div>
      ) : staff.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          No staff records found yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {staff.map((member) => (
            <div key={member.id} className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                    {member.full_name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{member.full_name}</p>
                    <p className="text-xs text-muted-foreground">{member.role}</p>
                  </div>
                </div>
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", statusTone(member.status))}>
                  {member.status}
                </span>
              </div>

              <div className="space-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{member.email || "No email"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{member.phone || "No phone"}</span>
                </div>
              </div>

              <div className="mt-3 border-t border-border pt-3 text-sm">
                <span className="text-muted-foreground">Shift: </span>
                <span className="font-medium text-foreground">{member.shift || "Not assigned"}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Staff;
