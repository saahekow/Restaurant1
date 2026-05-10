import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Clock, Plus, Users, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  createReservation,
  fetchReservations,
  formatDateTime,
  ReservationRecord,
  statusTone,
  updateReservationStatus,
} from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const initialForm = {
  guest_name: "",
  guest_email: "",
  guest_phone: "",
  reserved_for: "",
  party_size: "",
  table_label: "",
  status: "pending",
  notes: "",
};

const Reservations = () => {
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const { toast } = useToast();

  useEffect(() => {
    loadReservations();
  }, []);

  async function loadReservations() {
    try {
      setLoading(true);
      setReservations(await fetchReservations());
    } catch (error) {
      console.error("Error loading reservations:", error);
      toast({
        title: "Reservations unavailable",
        description: "Could not load reservations from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateReservation(event: React.FormEvent) {
    event.preventDefault();

    try {
      await createReservation({
        guest_name: formData.guest_name.trim(),
        guest_email: formData.guest_email.trim() || null,
        guest_phone: formData.guest_phone.trim() || null,
        reserved_for: new Date(formData.reserved_for).toISOString(),
        party_size: Number(formData.party_size),
        table_label: formData.table_label.trim() || null,
        status: formData.status,
        notes: formData.notes.trim() || null,
      });

      toast({
        title: "Reservation added",
        description: "The reservation is now stored in Supabase.",
      });

      setFormData(initialForm);
      setShowAddModal(false);
      await loadReservations();
    } catch (error) {
      console.error("Error creating reservation:", error);
      toast({
        title: "Save failed",
        description: "The reservation could not be saved.",
        variant: "destructive",
      });
    }
  }

  async function handleStatusChange(id: string, status: string) {
    try {
      await updateReservationStatus(id, status);
      toast({
        title: "Reservation updated",
        description: `Status changed to ${status}.`,
      });
      await loadReservations();
    } catch (error) {
      console.error("Error updating reservation:", error);
      toast({
        title: "Update failed",
        description: "The reservation status could not be updated.",
        variant: "destructive",
      });
    }
  }

  const todayCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return reservations.filter((reservation) => reservation.reserved_for.slice(0, 10) === today).length;
  }, [reservations]);

  const totalGuests = reservations.reduce((sum, reservation) => sum + Number(reservation.party_size || 0), 0);
  const pendingCount = reservations.filter((reservation) => reservation.status === "pending").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reservations</h2>
          <p className="text-sm text-muted-foreground">Manage real reservation records from Supabase.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> New Reservation
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
            <CalendarClock className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Today</p>
            <p className="text-xl font-bold text-foreground">{todayCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
            <Users className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Guests</p>
            <p className="text-xl font-bold text-foreground">{totalGuests}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
            <Clock className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-xl font-bold text-warning">{pendingCount}</p>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-lg bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">Create Reservation</h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReservation} className="grid gap-4 md:grid-cols-2">
              <input
                required
                placeholder="Guest name"
                value={formData.guest_name}
                onChange={(event) => setFormData((current) => ({ ...current, guest_name: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                type="email"
                placeholder="Guest email"
                value={formData.guest_email}
                onChange={(event) => setFormData((current) => ({ ...current, guest_email: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                placeholder="Guest phone"
                value={formData.guest_phone}
                onChange={(event) => setFormData((current) => ({ ...current, guest_phone: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                required
                type="datetime-local"
                value={formData.reserved_for}
                onChange={(event) => setFormData((current) => ({ ...current, reserved_for: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                required
                type="number"
                min="1"
                placeholder="Party size"
                value={formData.party_size}
                onChange={(event) => setFormData((current) => ({ ...current, party_size: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <input
                placeholder="Table label"
                value={formData.table_label}
                onChange={(event) => setFormData((current) => ({ ...current, table_label: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              />
              <select
                value={formData.status}
                onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <textarea
                placeholder="Notes"
                value={formData.notes}
                onChange={(event) => setFormData((current) => ({ ...current, notes: event.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2 md:col-span-2"
                rows={3}
              />

              <button className="rounded-lg bg-primary py-2 font-medium text-primary-foreground md:col-span-2">
                Save Reservation
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <p className="py-12 text-center text-muted-foreground">Loading reservations...</p>
        ) : reservations.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">No reservations stored yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="p-4 text-left font-medium text-muted-foreground">Guest</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Reserved For</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Party Size</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Table</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Status</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                    <td className="p-4">
                      <p className="font-semibold text-foreground">{reservation.guest_name}</p>
                      <p className="text-xs text-muted-foreground">{reservation.guest_email || reservation.guest_phone || "No contact saved"}</p>
                    </td>
                    <td className="p-4 text-muted-foreground">{formatDateTime(reservation.reserved_for)}</td>
                    <td className="p-4 text-foreground">{reservation.party_size}</td>
                    <td className="p-4 text-muted-foreground">{reservation.table_label || "Unassigned"}</td>
                    <td className="p-4">
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", statusTone(reservation.status))}>
                        {reservation.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={reservation.status}
                        onChange={(event) => handleStatusChange(reservation.id, event.target.value)}
                        className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reservations;
