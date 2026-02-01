import { Globe, MapPin, Cloud } from "lucide-react";

interface ProductOriginInfoProps {
  originCountry?: string | null;
  nativeHabitat?: string | null;
  climateZone?: string[] | null;
}

const ProductOriginInfo = ({
  originCountry,
  nativeHabitat,
  climateZone,
}: ProductOriginInfoProps) => {
  const hasData = originCountry || nativeHabitat || (climateZone && climateZone.length > 0);
  
  if (!hasData) return null;

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-4">
        <Globe className="h-5 w-5 text-primary" />
        <h3 className="font-serif text-lg font-semibold text-foreground">
          Asal & Habitat
        </h3>
      </div>

      <div className="space-y-4">
        {/* Origin Country */}
        {originCountry && (
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <MapPin className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Negara Asal</p>
              <p className="text-sm font-medium text-foreground">{originCountry}</p>
            </div>
          </div>
        )}

        {/* Native Habitat */}
        {nativeHabitat && (
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Globe className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Habitat Asli</p>
              <p className="text-sm text-foreground leading-relaxed">{nativeHabitat}</p>
            </div>
          </div>
        )}

        {/* Climate Zones */}
        {climateZone && climateZone.length > 0 && (
          <div className="flex items-start gap-3">
            <div className="p-2 bg-cyan-100 rounded-lg">
              <Cloud className="h-4 w-4 text-cyan-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Zona Iklim</p>
              <div className="flex flex-wrap gap-1.5">
                {climateZone.map((zone, index) => (
                  <span
                    key={index}
                    className="inline-block px-2.5 py-1 bg-muted text-xs font-medium text-foreground rounded-full"
                  >
                    {zone}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductOriginInfo;
