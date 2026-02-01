import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Sample plant data generator
const plantNames: Record<string, { names: string[]; scientificPrefix: string }> = {
  "Aquatic Plant": {
    names: ["Water Lily", "Lotus Pink", "Java Fern", "Amazon Sword", "Anubias Nana", "Water Hyacinth", "Cabomba", "Hornwort", "Duckweed", "Vallisneria"],
    scientificPrefix: "Aquatica"
  },
  "Aroid": {
    names: ["Monstera Deliciosa", "Philodendron Pink Princess", "Anthurium Clarinervium", "Alocasia Zebrina", "Pothos Golden", "Syngonium Albo", "Caladium Bicolor", "Dieffenbachia Seguine", "Spathiphyllum Peace Lily", "Aglaonema Red"],
    scientificPrefix: "Araceae"
  },
  "Begonia": {
    names: ["Begonia Rex", "Begonia Maculata", "Begonia Escargot", "Begonia Angel Wing", "Begonia Iron Cross", "Begonia Polka Dot", "Begonia Fireworks", "Begonia Gryphon", "Begonia Silver Spot", "Begonia Dragon Wing"],
    scientificPrefix: "Begonia"
  },
  "Bonsai": {
    names: ["Ficus Ginseng", "Juniper Procumbens", "Chinese Elm", "Japanese Maple", "Fukien Tea", "Jade Bonsai", "Azalea Bonsai", "Pine Bonsai", "Serissa Foetida", "Carmona Retusa"],
    scientificPrefix: "Bonsai"
  },
  "Flower": {
    names: ["Rose Hybrid", "Orchid Phalaenopsis", "Hibiscus Rosa", "Jasmine Arabian", "Gardenia Augusta", "Plumeria Frangipani", "Adenium Obesum", "Bougainvillea Spectabilis", "Ixora Coccinea", "Heliconia Rostrata"],
    scientificPrefix: "Flora"
  },
  "Fruit": {
    names: ["Lemon Meyer", "Orange Mandarin", "Mango Harumanis", "Guava Crystal", "Dragon Fruit Red", "Papaya Calina", "Starfruit Belimbing", "Longan Diamond", "Rambutan Binjai", "Durian Musang King"],
    scientificPrefix: "Fructus"
  },
  "Herb": {
    names: ["Basil Sweet", "Mint Peppermint", "Rosemary Officinalis", "Lavender Angustifolia", "Thyme Common", "Oregano Vulgare", "Sage Officinalis", "Lemongrass Cymbopogon", "Pandan Wangi", "Kemangi Indonesia"],
    scientificPrefix: "Herba"
  },
  "Hoya": {
    names: ["Hoya Kerrii", "Hoya Carnosa", "Hoya Pubicalyx", "Hoya Linearis", "Hoya Obovata", "Hoya Bella", "Hoya Curtisii", "Hoya Compacta", "Hoya Australis", "Hoya Lacunosa"],
    scientificPrefix: "Hoya"
  },
  "Jungle Plant": {
    names: ["Calathea Orbifolia", "Maranta Leuconeura", "Stromanthe Triostar", "Ctenanthe Setosa", "Fittonia Albivenis", "Peperomia Watermelon", "Pilea Peperomioides", "Tradescantia Zebrina", "Episcia Cupreata", "Columnea Gloriosa"],
    scientificPrefix: "Tropicalis"
  },
  "Ornamental Plant": {
    names: ["Dracaena Marginata", "Croton Petra", "Cordyline Fruticosa", "Coleus Blumei", "Caladium Thai", "Asparagus Fern", "Boston Fern", "Bird of Paradise", "Rubber Plant", "Fiddle Leaf Fig"],
    scientificPrefix: "Ornamentum"
  },
  "Platycerium": {
    names: ["Platycerium Bifurcatum", "Platycerium Superbum", "Platycerium Willinckii", "Platycerium Coronarium", "Platycerium Grande", "Platycerium Veitchii", "Platycerium Stemaria", "Platycerium Elephantotis", "Platycerium Alcicorne", "Platycerium Wandae"],
    scientificPrefix: "Platycerium"
  },
  "Sansevieria": {
    names: ["Sansevieria Trifasciata", "Sansevieria Moonshine", "Sansevieria Cylindrica", "Sansevieria Black Gold", "Sansevieria Laurentii", "Sansevieria Hahnii", "Sansevieria Bantel Sensation", "Sansevieria Whale Fin", "Sansevieria Fernwood", "Sansevieria Starfish"],
    scientificPrefix: "Sansevieria"
  },
  "Tanaman Proyek": {
    names: ["Pucuk Merah", "Bougainvillea Bush", "Kembang Sepatu", "Soka Merah", "Duranta Gold", "Lee Kwan Yew", "Teh-tehan", "Puring Codiaeum", "Heliconia Ginger", "Palm Palem Kuning"],
    scientificPrefix: "Projectum"
  }
};

const generatePrice = () => {
  const prices = [75000, 100000, 125000, 150000, 175000, 200000, 250000, 300000, 350000, 400000, 450000, 500000, 600000, 750000, 850000];
  return prices[Math.floor(Math.random() * prices.length)];
};

const generateStock = () => Math.floor(Math.random() * 50) + 5;

const placeholderImages = [
  "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400",
  "https://images.unsplash.com/photo-1463154545680-d59320fd685d?w=400",
  "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400",
  "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400",
  "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=400",
  "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400",
  "https://images.unsplash.com/photo-1520412099551-62b6bafeb5bb?w=400",
  "https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=400",
  "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=400",
  "https://images.unsplash.com/photo-1518882605630-8eb763f27a0d?w=400"
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch all varieties
    const { data: varieties, error: varietiesError } = await supabase
      .from("varieties")
      .select("id, name");

    if (varietiesError) throw varietiesError;

    // Fetch species for mapping
    const { data: speciesList, error: speciesError } = await supabase
      .from("species")
      .select("id, name, variety_id");

    if (speciesError) throw speciesError;

    const plantsToInsert: any[] = [];

    for (const variety of varieties || []) {
      const plantData = plantNames[variety.name];
      if (!plantData) continue;

      // Get species for this variety
      const varietySpecies = speciesList?.filter(s => s.variety_id === variety.id) || [];

      for (let i = 0; i < plantData.names.length; i++) {
        const name = plantData.names[i];
        const scientificName = `${plantData.scientificPrefix} ${name.split(" ").pop()?.toLowerCase() || "sp"}`;
        
        // Assign species if available (for Aroid category)
        let speciesId = null;
        if (varietySpecies.length > 0) {
          // Match species name if possible
          const matchingSpecies = varietySpecies.find(s => 
            name.toLowerCase().includes(s.name.toLowerCase())
          );
          speciesId = matchingSpecies?.id || varietySpecies[i % varietySpecies.length]?.id;
        }

        plantsToInsert.push({
          name,
          scientific_name: scientificName,
          variety_id: variety.id,
          species_id: speciesId,
          price: generatePrice(),
          stock: generateStock(),
          image_url: placeholderImages[i % placeholderImages.length],
          description: `${name} adalah tanaman ${variety.name.toLowerCase()} yang cantik dan mudah dirawat. Cocok untuk koleksi indoor maupun outdoor.`,
          is_featured: i < 2 // First 2 plants of each category are featured
        });
      }
    }

    // Insert plants in batches
    const batchSize = 50;
    let insertedCount = 0;

    for (let i = 0; i < plantsToInsert.length; i += batchSize) {
      const batch = plantsToInsert.slice(i, i + batchSize);
      const { error: insertError } = await supabase
        .from("plants")
        .insert(batch);

      if (insertError) throw insertError;
      insertedCount += batch.length;
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully inserted ${insertedCount} plants across ${varieties?.length || 0} categories`,
        details: {
          totalPlants: insertedCount,
          categories: varieties?.length || 0
        }
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error seeding plants:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
