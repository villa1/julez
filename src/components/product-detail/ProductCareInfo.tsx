import { Sun, Droplets, Wind, Gauge, Sprout, Timer } from "lucide-react";
import type { 
  LightRequirementType, 
  WateringAmountType, 
  HumidityLevelType, 
  CareDifficultyType,
  GrowthRateType,
  LifespanType
} from "@/hooks/usePlantDetail";

interface ProductCareInfoProps {
  lightRequirement?: LightRequirementType | null;
  wateringAmount?: WateringAmountType | null;
  wateringFrequency?: string | null;
  humidity?: HumidityLevelType | null;
  careDifficulty?: CareDifficultyType | null;
  careTips?: string | null;
  growthRate?: GrowthRateType | null;
  lifespan?: LifespanType | null;
}

const lightLabels: Record<LightRequirementType, string> = {
  low: "Cahaya Rendah",
  bright_indirect: "Terang Tidak Langsung",
  full_sun: "Sinar Matahari Penuh",
  partial_shade: "Teduh Sebagian",
};

const waterLabels: Record<WateringAmountType, string> = {
  light: "Sedikit",
  moderate: "Sedang",
  heavy: "Banyak",
};

const humidityLabels: Record<HumidityLevelType, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
};

const difficultyLabels: Record<CareDifficultyType, string> = {
  beginner: "Pemula",
  intermediate: "Menengah",
  advanced: "Ahli",
};

const difficultyColors: Record<CareDifficultyType, string> = {
  beginner: "text-green-600 bg-green-50",
  intermediate: "text-amber-600 bg-amber-50",
  advanced: "text-red-600 bg-red-50",
};

const growthLabels: Record<GrowthRateType, string> = {
  slow: "Lambat",
  moderate: "Sedang",
  fast: "Cepat",
};

const lifespanLabels: Record<LifespanType, string> = {
  annual: "Tahunan",
  perennial: "Abadi",
  biennial: "Dwi-tahunan",
};

const ProductCareInfo = ({
  lightRequirement,
  wateringAmount,
  wateringFrequency,
  humidity,
  careDifficulty,
  careTips,
  growthRate,
  lifespan,
}: ProductCareInfoProps) => {
  const hasData = lightRequirement || wateringAmount || humidity || careDifficulty || growthRate || lifespan;
  
  if (!hasData) return null;

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="font-serif text-lg font-semibold text-foreground mb-4">
        Panduan Perawatan
      </h3>
      
      {/* Care Difficulty Badge */}
      {careDifficulty && (
        <div className="mb-4">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${difficultyColors[careDifficulty]}`}>
            <Gauge className="h-4 w-4" />
            Level: {difficultyLabels[careDifficulty]}
          </span>
        </div>
      )}

      {/* Care Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {lightRequirement && (
          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Sun className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Cahaya</p>
              <p className="text-sm font-medium text-foreground">{lightLabels[lightRequirement]}</p>
            </div>
          </div>
        )}

        {wateringAmount && (
          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Droplets className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Penyiraman</p>
              <p className="text-sm font-medium text-foreground">
                {waterLabels[wateringAmount]}
                {wateringFrequency && <span className="text-muted-foreground"> ({wateringFrequency})</span>}
              </p>
            </div>
          </div>
        )}

        {humidity && (
          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <div className="p-2 bg-cyan-100 rounded-lg">
              <Wind className="h-4 w-4 text-cyan-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Kelembaban</p>
              <p className="text-sm font-medium text-foreground">{humidityLabels[humidity]}</p>
            </div>
          </div>
        )}

        {growthRate && (
          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <div className="p-2 bg-green-100 rounded-lg">
              <Sprout className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Pertumbuhan</p>
              <p className="text-sm font-medium text-foreground">{growthLabels[growthRate]}</p>
            </div>
          </div>
        )}

        {lifespan && (
          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Timer className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Masa Hidup</p>
              <p className="text-sm font-medium text-foreground">{lifespanLabels[lifespan]}</p>
            </div>
          </div>
        )}
      </div>

      {/* Care Tips */}
      {careTips && (
        <div className="pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Tips Perawatan</p>
          <p className="text-sm text-foreground leading-relaxed">{careTips}</p>
        </div>
      )}
    </div>
  );
};

export default ProductCareInfo;
