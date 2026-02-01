import { User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductArtistProps {
  title?: string;
  name: string;
  role: string;
  nursery: string;
  experience: string;
  specialization?: string;
  imageUrl?: string;
  onViewProfile?: () => void;
}

const ProductArtist = ({
  title = "The Specimen's Journey",
  name,
  role,
  nursery,
  experience,
  specialization,
  imageUrl,
  onViewProfile,
}: ProductArtistProps) => {
  return (
    <div className="bg-forest text-primary-foreground rounded-xl p-5">
      <h3 className="font-serif text-lg font-semibold mb-4">{title}</h3>
      
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-14 h-14 rounded-full bg-primary-foreground/20 flex items-center justify-center shrink-0 overflow-hidden">
          {imageUrl ? (
            <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <User className="w-6 h-6 text-primary-foreground/70" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-serif text-lg font-semibold">{name}</p>
          <p className="text-xs font-medium tracking-wide uppercase text-primary-foreground/70 mt-0.5">
            {role}
          </p>
          <p className="text-sm text-primary-foreground/80 mt-2">{nursery}</p>
          
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs">
            <div>
              <span className="text-primary-foreground/60 uppercase tracking-wide">Experience:</span>{" "}
              <span className="font-medium">{experience}</span>
            </div>
            {specialization && (
              <div>
                <span className="text-primary-foreground/60 uppercase tracking-wide">Specialization:</span>{" "}
                <span className="font-medium">{specialization}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {onViewProfile && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onViewProfile}
          className="mt-4 text-primary-foreground hover:text-primary-foreground hover:bg-primary-foreground/10 gap-1 p-0 h-auto"
        >
          View Artist Profile
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
};

export default ProductArtist;
