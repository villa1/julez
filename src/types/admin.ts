/**
 * Centralized Admin Types
 * Consolidated type definitions to eliminate duplication
 */

// ============= Plant Types =============

export interface Plant {
  id: string;
  name: string;
  scientific_name: string | null;
  local_name: string | null;
  description: string | null;
  price: number | null;
  wholesale_price: number | null;
  stock: number | null;
  stock_status: 'available' | 'limited' | 'preorder' | 'sold_out' | null;
  min_order_qty: number | null;
  variety_id: string | null;
  species_id: string | null;
  image_url: string | null;
  sku: string | null;
  batch_number: string | null;
  availability_note: string | null;
  tags: string[] | null;
  is_featured: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface PlantImage {
  id: string;
  plant_id: string;
  image_url: string;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface PlantWithImages extends Plant {
  primaryImage?: string;
  imageCount: number;
}

// ============= Category Types =============

export interface Variety {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  species?: Species[];
  created_at: string;
  updated_at: string;
}

export interface Species {
  id: string;
  name: string;
  description: string | null;
  variety_id: string | null;
  created_at: string;
  updated_at: string;
}

// ============= Form Data Types =============

// Enum types for form
export type GrowthRateType = 'slow' | 'moderate' | 'fast';
export type LifespanType = 'annual' | 'perennial' | 'biennial';
export type CareDifficultyType = 'beginner' | 'intermediate' | 'advanced';
export type LightRequirementType = 'low' | 'bright_indirect' | 'full_sun' | 'partial_shade';
export type WateringAmountType = 'light' | 'moderate' | 'heavy';
export type HumidityLevelType = 'low' | 'medium' | 'high';
export type ShippingRiskType = 'low' | 'medium' | 'high';

export interface PlantFormData {
  // Basic Info
  name: string;
  scientific_name: string;
  local_name: string;
  description: string;
  
  // Pricing & Stock
  price: string;
  wholesale_price: string;
  stock: string;
  stock_status: string;
  min_order_qty: string;
  availability_note: string;
  
  // Category
  variety_id: string;
  species_id: string;
  
  // Product Info
  sku: string;
  batch_number: string;
  tags: string[];
  is_featured: boolean;
  
  // Phase 2: Physical Characteristics
  growth_rate: string;
  lifespan: string;
  mature_size_description: string;
  
  // Phase 3: Care Requirements
  light_requirement: string;
  watering_amount: string;
  watering_frequency: string;
  humidity: string;
  care_difficulty: string;
  care_tips: string;
  
  // Phase 4: Shipping & Handling
  shipping_risk: string;
  is_fragile: boolean;
  requires_heat_pack: boolean;
  packaging_notes: string;
  
  // Phase 5: Safety & Toxicity
  is_toxic: boolean;
  toxicity_details: string;
  pet_safe: boolean;
  child_safe: boolean;
  
  // Phase 6: Origin & Habitat
  origin_country: string;
  native_habitat: string;
  climate_zone: string[];
}

export const initialPlantFormData: PlantFormData = {
  name: '',
  scientific_name: '',
  local_name: '',
  description: '',
  price: '',
  wholesale_price: '',
  stock: '',
  stock_status: 'available',
  min_order_qty: '1',
  availability_note: '',
  variety_id: '',
  species_id: '',
  sku: '',
  batch_number: '',
  tags: [],
  is_featured: false,
  // Phase 2
  growth_rate: '',
  lifespan: '',
  mature_size_description: '',
  // Phase 3
  light_requirement: '',
  watering_amount: '',
  watering_frequency: '',
  humidity: '',
  care_difficulty: '',
  care_tips: '',
  // Phase 4
  shipping_risk: '',
  is_fragile: false,
  requires_heat_pack: false,
  packaging_notes: '',
  // Phase 5
  is_toxic: false,
  toxicity_details: '',
  pet_safe: true,
  child_safe: true,
  // Phase 6
  origin_country: '',
  native_habitat: '',
  climate_zone: [],
};

// ============= Helper Functions =============

export const plantToFormData = (plant: Plant): PlantFormData => ({
  name: plant.name || '',
  scientific_name: plant.scientific_name || '',
  local_name: plant.local_name || '',
  description: plant.description || '',
  price: plant.price?.toString() || '',
  wholesale_price: plant.wholesale_price?.toString() || '',
  stock: plant.stock?.toString() || '',
  stock_status: plant.stock_status || 'available',
  min_order_qty: plant.min_order_qty?.toString() || '1',
  availability_note: plant.availability_note || '',
  variety_id: plant.variety_id || '',
  species_id: plant.species_id || '',
  sku: plant.sku || '',
  batch_number: plant.batch_number || '',
  tags: plant.tags || [],
  is_featured: plant.is_featured || false,
  // Phase 2
  growth_rate: (plant as any).growth_rate || '',
  lifespan: (plant as any).lifespan || '',
  mature_size_description: (plant as any).mature_size_description || '',
  // Phase 3
  light_requirement: (plant as any).light_requirement || '',
  watering_amount: (plant as any).watering_amount || '',
  watering_frequency: (plant as any).watering_frequency || '',
  humidity: (plant as any).humidity || '',
  care_difficulty: (plant as any).care_difficulty || '',
  care_tips: (plant as any).care_tips || '',
  // Phase 4
  shipping_risk: (plant as any).shipping_risk || '',
  is_fragile: (plant as any).is_fragile || false,
  requires_heat_pack: (plant as any).requires_heat_pack || false,
  packaging_notes: (plant as any).packaging_notes || '',
  // Phase 5
  is_toxic: (plant as any).is_toxic || false,
  toxicity_details: (plant as any).toxicity_details || '',
  pet_safe: (plant as any).pet_safe ?? true,
  child_safe: (plant as any).child_safe ?? true,
  // Phase 6
  origin_country: (plant as any).origin_country || '',
  native_habitat: (plant as any).native_habitat || '',
  climate_zone: (plant as any).climate_zone || [],
});

export interface PlantInsertData {
  name: string;
  scientific_name?: string | null;
  local_name?: string | null;
  description?: string | null;
  price?: number | null;
  wholesale_price?: number | null;
  stock?: number | null;
  stock_status?: 'available' | 'limited' | 'preorder' | 'sold_out' | null;
  min_order_qty?: number | null;
  variety_id?: string | null;
  species_id?: string | null;
  sku?: string | null;
  batch_number?: string | null;
  availability_note?: string | null;
  tags?: string[] | null;
  is_featured?: boolean | null;
  // Phase 2
  growth_rate?: GrowthRateType | null;
  lifespan?: LifespanType | null;
  mature_size_description?: string | null;
  // Phase 3
  light_requirement?: LightRequirementType | null;
  watering_amount?: WateringAmountType | null;
  watering_frequency?: string | null;
  humidity?: HumidityLevelType | null;
  care_difficulty?: CareDifficultyType | null;
  care_tips?: string | null;
  // Phase 4
  shipping_risk?: ShippingRiskType | null;
  is_fragile?: boolean | null;
  requires_heat_pack?: boolean | null;
  packaging_notes?: string | null;
  // Phase 5
  is_toxic?: boolean | null;
  toxicity_details?: string | null;
  pet_safe?: boolean | null;
  child_safe?: boolean | null;
  // Phase 6
  origin_country?: string | null;
  native_habitat?: string | null;
  climate_zone?: string[] | null;
}

export const formDataToPlant = (formData: PlantFormData): PlantInsertData => ({
  name: formData.name.trim(),
  scientific_name: formData.scientific_name.trim() || null,
  local_name: formData.local_name.trim() || null,
  description: formData.description.trim() || null,
  price: formData.price ? parseFloat(formData.price) : null,
  wholesale_price: formData.wholesale_price ? parseFloat(formData.wholesale_price) : null,
  stock: formData.stock ? parseInt(formData.stock) : null,
  stock_status: formData.stock_status as Plant['stock_status'] || null,
  min_order_qty: formData.min_order_qty ? parseInt(formData.min_order_qty) : 1,
  variety_id: formData.variety_id || null,
  species_id: formData.species_id || null,
  sku: formData.sku.trim() || null,
  batch_number: formData.batch_number.trim() || null,
  availability_note: formData.availability_note.trim() || null,
  tags: formData.tags.length > 0 ? formData.tags : null,
  is_featured: formData.is_featured,
  // Phase 2
  growth_rate: formData.growth_rate as GrowthRateType || null,
  lifespan: formData.lifespan as LifespanType || null,
  mature_size_description: formData.mature_size_description.trim() || null,
  // Phase 3
  light_requirement: formData.light_requirement as LightRequirementType || null,
  watering_amount: formData.watering_amount as WateringAmountType || null,
  watering_frequency: formData.watering_frequency.trim() || null,
  humidity: formData.humidity as HumidityLevelType || null,
  care_difficulty: formData.care_difficulty as CareDifficultyType || null,
  care_tips: formData.care_tips.trim() || null,
  // Phase 4
  shipping_risk: formData.shipping_risk as ShippingRiskType || null,
  is_fragile: formData.is_fragile,
  requires_heat_pack: formData.requires_heat_pack,
  packaging_notes: formData.packaging_notes.trim() || null,
  // Phase 5
  is_toxic: formData.is_toxic,
  toxicity_details: formData.toxicity_details.trim() || null,
  pet_safe: formData.pet_safe,
  child_safe: formData.child_safe,
  // Phase 6
  origin_country: formData.origin_country.trim() || null,
  native_habitat: formData.native_habitat.trim() || null,
  climate_zone: formData.climate_zone.length > 0 ? formData.climate_zone : null,
});
