import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PlantImage {
  id: string;
  plant_id: string;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
  created_at: string;
}

export interface Species {
  id: string;
  name: string;
  description: string | null;
  variety_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Variety {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  created_at: string;
  updated_at: string;
}

// Enum types matching database
export type StockStatusType = 'available' | 'limited' | 'preorder' | 'sold_out';
export type GrowthRateType = 'slow' | 'moderate' | 'fast';
export type LifespanType = 'annual' | 'perennial' | 'biennial';
export type CareDifficultyType = 'beginner' | 'intermediate' | 'advanced';
export type LightRequirementType = 'low' | 'bright_indirect' | 'full_sun' | 'partial_shade';
export type WateringAmountType = 'light' | 'moderate' | 'heavy';
export type HumidityLevelType = 'low' | 'medium' | 'high';
export type ShippingRiskType = 'low' | 'medium' | 'high';

// Physical specs JSONB structure
export interface PhysicalSpecs {
  height_cm?: number;
  width_cm?: number;
  pot_size_cm?: number;
  weight_kg?: number;
  [key: string]: unknown;
}

export interface PlantDetail {
  id: string;
  name: string;
  scientific_name: string | null;
  description: string | null;
  price: number | null;
  stock: number | null;
  image_url: string | null;
  is_featured: boolean | null;
  species_id: string | null;
  variety_id: string | null;
  created_at: string;
  updated_at: string;
  species: Species | null;
  variety: Variety | null;
  images: PlantImage[];
  
  // Phase 1: Identity & Pricing
  local_name: string | null;
  sku: string | null;
  batch_number: string | null;
  tags: string[] | null;
  wholesale_price: number | null;
  min_order_qty: number | null;
  stock_status: StockStatusType | null;
  availability_note: string | null;
  teaser_text: string | null; // Marketing teaser/hook text
  
  // Phase 2: Physical Characteristics
  physical_specs: PhysicalSpecs | null;
  growth_rate: GrowthRateType | null;
  lifespan: LifespanType | null;
  mature_size_description: string | null;
  
  // Phase 3: Care Requirements
  light_requirement: LightRequirementType | null;
  watering_amount: WateringAmountType | null;
  watering_frequency: string | null;
  humidity: HumidityLevelType | null;
  care_difficulty: CareDifficultyType | null;
  care_tips: string | null;
  
  // Phase 4: Shipping & Handling
  shipping_risk: ShippingRiskType | null;
  is_fragile: boolean | null;
  requires_heat_pack: boolean | null;
  packaging_notes: string | null;
  
  // Phase 5: Safety & Toxicity
  is_toxic: boolean | null;
  toxicity_details: string | null;
  pet_safe: boolean | null;
  child_safe: boolean | null;
  
  // Phase 6: Origin & Habitat
  origin_country: string | null;
  native_habitat: string | null;
  climate_zone: string[] | null;
}

const fetchPlantDetail = async (plantId: string): Promise<PlantDetail | null> => {
  // Fetch plant with species and variety
  const { data: plant, error: plantError } = await supabase
    .from("plants")
    .select(`
      *,
      species:species_id (*),
      variety:variety_id (*)
    `)
    .eq("id", plantId)
    .single();

  if (plantError) {
    if (plantError.code === "PGRST116") {
      // No rows returned
      return null;
    }
    throw plantError;
  }

  // Fetch plant images
  const { data: images, error: imagesError } = await supabase
    .from("plant_images")
    .select("*")
    .eq("plant_id", plantId)
    .order("sort_order", { ascending: true });

  if (imagesError) {
    console.error("Error fetching plant images:", imagesError);
  }

  return {
    ...plant,
    images: (images || []) as PlantImage[],
  } as PlantDetail;
};

export const usePlantDetail = (plantId: string | undefined) => {
  return useQuery({
    queryKey: ["plant-detail", plantId],
    queryFn: () => {
      if (!plantId) return null;
      return fetchPlantDetail(plantId);
    },
    enabled: !!plantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Fetch related plants by variety or species
export const useRelatedPlants = (
  currentPlantId: string | undefined,
  varietyId: string | null | undefined,
  speciesId: string | null | undefined,
  limit: number = 4
) => {
  return useQuery({
    queryKey: ["related-plants", currentPlantId, varietyId, speciesId],
    queryFn: async () => {
      if (!currentPlantId) return [];

      let query = supabase
        .from("plants")
        .select(`
          *,
          species:species_id (*),
          variety:variety_id (*)
        `)
        .neq("id", currentPlantId)
        .limit(limit);

      // Prioritize same variety, then same species
      if (varietyId) {
        query = query.eq("variety_id", varietyId);
      } else if (speciesId) {
        query = query.eq("species_id", speciesId);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching related plants:", error);
        return [];
      }

      // If not enough results, fetch more without filter
      if (data.length < limit) {
        const { data: morePlants } = await supabase
          .from("plants")
          .select(`
            *,
            species:species_id (*),
            variety:variety_id (*)
          `)
          .neq("id", currentPlantId)
          .not("id", "in", `(${data.map((p) => p.id).join(",")})`)
          .limit(limit - data.length);

        return [...data, ...(morePlants || [])];
      }

      return data;
    },
    enabled: !!currentPlantId,
    staleTime: 5 * 60 * 1000,
  });
};

export default usePlantDetail;
