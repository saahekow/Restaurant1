import { Star } from "lucide-react";

const reviews = [
  { name: "Sarah Johnson", rating: 5, date: "Feb 26, 2026", text: "Amazing food and great service! The burger was perfectly cooked. Will definitely be coming back for more." },
  { name: "Mike Anderson", rating: 4, date: "Feb 25, 2026", text: "Great atmosphere and delicious pizza. The only thing I'd improve is the wait time, but overall a wonderful experience." },
  { name: "Emily Davis", rating: 5, date: "Feb 24, 2026", text: "Best sushi in town! Fresh ingredients and beautiful presentation. The staff was incredibly friendly and attentive." },
  { name: "David Wilson", rating: 3, date: "Feb 23, 2026", text: "Food was decent but the service was a bit slow. The carbonara could use more flavor. Average experience overall." },
  { name: "Lisa Brown", rating: 5, date: "Feb 22, 2026", text: "Absolutely loved the grilled salmon! Perfectly seasoned and cooked to perfection. The ambiance is also top-notch." },
  { name: "James Taylor", rating: 4, date: "Feb 21, 2026", text: "Great selection of dishes and reasonable prices. The chicken wings were crispy and flavorful. Good value for money." },
];

const Reviews = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reviews</h2>
          <p className="text-sm text-muted-foreground">Customer feedback and ratings</p>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="bg-card rounded-xl border border-border p-4 flex-1 text-center">
          <p className="text-3xl font-bold text-foreground">4.5</p>
          <div className="flex justify-center my-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < 4 ? "fill-warning text-warning" : "text-border"}`} />)}</div>
          <p className="text-sm text-muted-foreground">Average Rating</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex-1 text-center">
          <p className="text-3xl font-bold text-foreground">{reviews.length}</p>
          <p className="text-sm text-muted-foreground mt-2">Total Reviews</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex-1 text-center">
          <p className="text-3xl font-bold text-success">83%</p>
          <p className="text-sm text-muted-foreground mt-2">Positive</p>
        </div>
      </div>

      <div className="space-y-3">
        {reviews.map((r, i) => (
          <div key={i} className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm font-bold text-primary">
                  {r.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{r.name}</p>
                  <p className="text-xs text-muted-foreground">{r.date}</p>
                </div>
              </div>
              <div className="flex">{Array.from({ length: 5 }).map((_, j) => <Star key={j} className={`w-4 h-4 ${j < r.rating ? "fill-warning text-warning" : "text-border"}`} />)}</div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reviews;
