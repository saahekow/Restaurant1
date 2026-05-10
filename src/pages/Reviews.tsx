import { useEffect, useMemo, useState } from "react";
import { Plus, Star, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  createReview,
  fetchReviews,
  formatDateOnly,
  ReviewRecord,
  statusTone,
} from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const initialForm = {
  customer_name: "",
  rating: 5,
  review_text: "",
  status: "approved",
};

const Reviews = () => {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const { toast } = useToast();

  useEffect(() => {
    loadReviews();
  }, []);

  async function loadReviews() {
    try {
      setLoading(true);
      setReviews(await fetchReviews());
    } catch (error) {
      console.error("Error loading reviews:", error);
      toast({
        title: "Reviews unavailable",
        description: "Could not load reviews from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateReview(event: React.FormEvent) {
    event.preventDefault();

    try {
      await createReview({
        customer_name: formData.customer_name.trim(),
        rating: Number(formData.rating),
        review_text: formData.review_text.trim(),
        status: formData.status,
      });

      toast({
        title: "Review added",
        description: "The review was saved to Supabase.",
      });

      setFormData(initialForm);
      setShowAddModal(false);
      await loadReviews();
    } catch (error) {
      console.error("Error creating review:", error);
      toast({
        title: "Save failed",
        description: "The review could not be created.",
        variant: "destructive",
      });
    }
  }

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length;
  }, [reviews]);

  const positivePercent = useMemo(() => {
    if (reviews.length === 0) return 0;
    const positive = reviews.filter((review) => Number(review.rating || 0) >= 4).length;
    return Math.round((positive / reviews.length) * 100);
  }, [reviews]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reviews</h2>
          <p className="text-sm text-muted-foreground">Customer feedback stored in your database.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Review
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-3xl font-bold text-foreground">{averageRating.toFixed(1)}</p>
          <div className="my-1 flex justify-center">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                className={`h-4 w-4 ${index < Math.round(averageRating) ? "fill-warning text-warning" : "text-border"}`}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">Average Rating</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-3xl font-bold text-foreground">{reviews.length}</p>
          <p className="mt-2 text-sm text-muted-foreground">Total Reviews</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-3xl font-bold text-success">{positivePercent}%</p>
          <p className="mt-2 text-sm text-muted-foreground">Positive Reviews</p>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-lg bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">Add Review</h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReview} className="space-y-4">
              <input
                required
                placeholder="Customer name"
                value={formData.customer_name}
                onChange={(event) => setFormData((current) => ({ ...current, customer_name: event.target.value }))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2"
              />
              <div className="grid gap-4 md:grid-cols-2">
                <select
                  value={formData.rating}
                  onChange={(event) => setFormData((current) => ({ ...current, rating: Number(event.target.value) }))}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                >
                  <option value={5}>5 stars</option>
                  <option value={4}>4 stars</option>
                  <option value={3}>3 stars</option>
                  <option value={2}>2 stars</option>
                  <option value={1}>1 star</option>
                </select>
                <select
                  value={formData.status}
                  onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value }))}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                >
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>
              <textarea
                required
                rows={4}
                placeholder="Review text"
                value={formData.review_text}
                onChange={(event) => setFormData((current) => ({ ...current, review_text: event.target.value }))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2"
              />
              <button className="w-full rounded-lg bg-primary py-2 font-medium text-primary-foreground">
                Save Review
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          No reviews stored yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-xl border border-border bg-card p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                    {review.customer_name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{review.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{formatDateOnly(review.created_at)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`h-4 w-4 ${index < review.rating ? "fill-warning text-warning" : "text-border"}`}
                      />
                    ))}
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", statusTone(review.status))}>
                    {review.status}
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{review.review_text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reviews;
