interface Specification {
  label: string;
  value: string;
}

interface ProductSpecificationsProps {
  specifications: Specification[];
}

const ProductSpecifications = ({ specifications }: ProductSpecificationsProps) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {specifications.map((spec, index) => (
        <div
          key={index}
          className="bg-muted/50 rounded-lg p-4 border border-border/50"
        >
          <p className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-1">
            {spec.label}
          </p>
          <p className="text-sm font-medium text-foreground leading-snug">
            {spec.value}
          </p>
        </div>
      ))}
    </div>
  );
};

export default ProductSpecifications;
