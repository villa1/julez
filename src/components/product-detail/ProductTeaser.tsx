interface ProductTeaserProps {
  teaser?: string | null;
}

// Fallback teaser when database field is empty
const FALLBACK_TEASER = "Tanaman eksotis berkualitas tinggi yang dibudidayakan dengan penuh perhatian di nursery kami. Cocok untuk menambah keindahan ruangan Anda.";

const ProductTeaser = ({ teaser }: ProductTeaserProps) => {
  const displayTeaser = teaser?.trim() || FALLBACK_TEASER;

  return (
    <div className="bg-gradient-to-br from-accent/30 via-background to-accent/20 rounded-xl border border-border/50 p-5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        Tentang Tanaman
      </h3>
      <p className="text-sm text-foreground leading-relaxed">
        {displayTeaser}
      </p>
    </div>
  );
};

export default ProductTeaser;
