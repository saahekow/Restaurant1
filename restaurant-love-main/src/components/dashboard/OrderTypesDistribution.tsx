const types = [
  { label: "Dine-in", percent: 45, color: "bg-primary" },
  { label: "Takeaway", percent: 35, color: "bg-info" },
  { label: "Delivery", percent: 20, color: "bg-success" },
];

const OrderTypesDistribution = () => {
  return (
    <div className="bg-card rounded-xl p-5 border border-border">
      <h3 className="font-semibold text-foreground mb-4">Order Types Distribution</h3>
      <div className="space-y-4">
        {types.map((type) => (
          <div key={type.label}>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-muted-foreground">{type.label}</span>
              <span className="font-medium text-foreground">{type.percent}%</span>
            </div>
            <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
              <div className={`h-full ${type.color} rounded-full transition-all`} style={{ width: `${type.percent}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderTypesDistribution;
