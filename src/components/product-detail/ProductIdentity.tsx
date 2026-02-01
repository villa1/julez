interface IdentityItem {
  label: string;
  value: string;
}

interface ProductIdentityProps {
  title?: string;
  items: IdentityItem[];
}

const ProductIdentity = ({ title = "Plant Identity", items }: ProductIdentityProps) => {
  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="font-serif text-lg font-semibold text-foreground mb-4">
        {title}
      </h3>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="flex justify-between items-start py-2 border-b border-border/50 last:border-0"
          >
            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {item.label}
            </span>
            <span className="text-sm font-medium text-foreground text-right">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductIdentity;
