export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      article_images: {
        Row: {
          article_id: string
          caption: string | null
          created_at: string
          id: string
          image_url: string
          sort_order: number | null
        }
        Insert: {
          article_id: string
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          sort_order?: number | null
        }
        Update: {
          article_id?: string
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "article_images_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      articles: {
        Row: {
          article_type: Database["public"]["Enums"]["article_type"]
          author_name: string | null
          category: Database["public"]["Enums"]["article_category"]
          content: string | null
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          is_featured: boolean | null
          is_published: boolean | null
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          view_count: number | null
        }
        Insert: {
          article_type: Database["public"]["Enums"]["article_type"]
          author_name?: string | null
          category: Database["public"]["Enums"]["article_category"]
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
          view_count?: number | null
        }
        Update: {
          article_type?: Database["public"]["Enums"]["article_type"]
          author_name?: string | null
          category?: Database["public"]["Enums"]["article_category"]
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          view_count?: number | null
        }
        Relationships: []
      }
      customer_profiles: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      hero_sections: {
        Row: {
          background_color: string | null
          button_link: string | null
          button_text: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          page_slug: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          background_color?: string | null
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          page_slug: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          background_color?: string | null
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          page_slug?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      mandatory_pages: {
        Row: {
          content: string | null
          created_at: string
          id: string
          is_published: boolean
          is_required: boolean
          meta_description: string | null
          meta_title: string | null
          page_type: Database["public"]["Enums"]["mandatory_page_type"]
          slug: string
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          is_required?: boolean
          meta_description?: string | null
          meta_title?: string | null
          page_type?: Database["public"]["Enums"]["mandatory_page_type"]
          slug: string
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          is_required?: boolean
          meta_description?: string | null
          meta_title?: string | null
          page_type?: Database["public"]["Enums"]["mandatory_page_type"]
          slug?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      page_content: {
        Row: {
          content: Json
          created_at: string
          id: string
          is_active: boolean
          page_slug: string
          section_key: string
          sort_order: number
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          content?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          page_slug: string
          section_key: string
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          content?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          page_slug?: string
          section_key?: string
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      plant_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          is_primary: boolean
          plant_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          is_primary?: boolean
          plant_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          is_primary?: boolean
          plant_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "plant_images_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "plants"
            referencedColumns: ["id"]
          },
        ]
      }
      plants: {
        Row: {
          availability_note: string | null
          batch_number: string | null
          care_difficulty:
            | Database["public"]["Enums"]["care_difficulty_type"]
            | null
          care_tips: string | null
          child_safe: boolean | null
          climate_zone: string[] | null
          created_at: string
          description: string | null
          growth_rate: Database["public"]["Enums"]["growth_rate_type"] | null
          humidity: Database["public"]["Enums"]["humidity_level_type"] | null
          id: string
          image_url: string | null
          is_featured: boolean | null
          is_fragile: boolean | null
          is_toxic: boolean | null
          lifespan: Database["public"]["Enums"]["lifespan_type"] | null
          light_requirement:
            | Database["public"]["Enums"]["light_requirement_type"]
            | null
          local_name: string | null
          mature_size_description: string | null
          min_order_qty: number | null
          name: string
          native_habitat: string | null
          origin_country: string | null
          packaging_notes: string | null
          pet_safe: boolean | null
          physical_specs: Json | null
          price: number | null
          requires_heat_pack: boolean | null
          scientific_name: string | null
          shipping_risk:
            | Database["public"]["Enums"]["shipping_risk_type"]
            | null
          sku: string | null
          species_id: string | null
          stock: number | null
          stock_status: Database["public"]["Enums"]["stock_status_type"] | null
          tags: string[] | null
          teaser_text: string | null
          toxicity_details: string | null
          updated_at: string
          variety_id: string | null
          watering_amount:
            | Database["public"]["Enums"]["watering_amount_type"]
            | null
          watering_frequency: string | null
          wholesale_price: number | null
        }
        Insert: {
          availability_note?: string | null
          batch_number?: string | null
          care_difficulty?:
            | Database["public"]["Enums"]["care_difficulty_type"]
            | null
          care_tips?: string | null
          child_safe?: boolean | null
          climate_zone?: string[] | null
          created_at?: string
          description?: string | null
          growth_rate?: Database["public"]["Enums"]["growth_rate_type"] | null
          humidity?: Database["public"]["Enums"]["humidity_level_type"] | null
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          is_fragile?: boolean | null
          is_toxic?: boolean | null
          lifespan?: Database["public"]["Enums"]["lifespan_type"] | null
          light_requirement?:
            | Database["public"]["Enums"]["light_requirement_type"]
            | null
          local_name?: string | null
          mature_size_description?: string | null
          min_order_qty?: number | null
          name: string
          native_habitat?: string | null
          origin_country?: string | null
          packaging_notes?: string | null
          pet_safe?: boolean | null
          physical_specs?: Json | null
          price?: number | null
          requires_heat_pack?: boolean | null
          scientific_name?: string | null
          shipping_risk?:
            | Database["public"]["Enums"]["shipping_risk_type"]
            | null
          sku?: string | null
          species_id?: string | null
          stock?: number | null
          stock_status?: Database["public"]["Enums"]["stock_status_type"] | null
          tags?: string[] | null
          teaser_text?: string | null
          toxicity_details?: string | null
          updated_at?: string
          variety_id?: string | null
          watering_amount?:
            | Database["public"]["Enums"]["watering_amount_type"]
            | null
          watering_frequency?: string | null
          wholesale_price?: number | null
        }
        Update: {
          availability_note?: string | null
          batch_number?: string | null
          care_difficulty?:
            | Database["public"]["Enums"]["care_difficulty_type"]
            | null
          care_tips?: string | null
          child_safe?: boolean | null
          climate_zone?: string[] | null
          created_at?: string
          description?: string | null
          growth_rate?: Database["public"]["Enums"]["growth_rate_type"] | null
          humidity?: Database["public"]["Enums"]["humidity_level_type"] | null
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          is_fragile?: boolean | null
          is_toxic?: boolean | null
          lifespan?: Database["public"]["Enums"]["lifespan_type"] | null
          light_requirement?:
            | Database["public"]["Enums"]["light_requirement_type"]
            | null
          local_name?: string | null
          mature_size_description?: string | null
          min_order_qty?: number | null
          name?: string
          native_habitat?: string | null
          origin_country?: string | null
          packaging_notes?: string | null
          pet_safe?: boolean | null
          physical_specs?: Json | null
          price?: number | null
          requires_heat_pack?: boolean | null
          scientific_name?: string | null
          shipping_risk?:
            | Database["public"]["Enums"]["shipping_risk_type"]
            | null
          sku?: string | null
          species_id?: string | null
          stock?: number | null
          stock_status?: Database["public"]["Enums"]["stock_status_type"] | null
          tags?: string[] | null
          teaser_text?: string | null
          toxicity_details?: string | null
          updated_at?: string
          variety_id?: string | null
          watering_amount?:
            | Database["public"]["Enums"]["watering_amount_type"]
            | null
          watering_frequency?: string | null
          wholesale_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "plants_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "species"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plants_variety_id_fkey"
            columns: ["variety_id"]
            isOneToOne: false
            referencedRelation: "varieties"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_type: string
          setting_value: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_type?: string
          setting_value?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_type?: string
          setting_value?: Json
          updated_at?: string
        }
        Relationships: []
      }
      species: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          variety_id: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          variety_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          variety_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "species_variety_id_fkey"
            columns: ["variety_id"]
            isOneToOne: false
            referencedRelation: "varieties"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      varieties: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      article_category: "portfolio" | "knowledge"
      article_type:
        | "logistics"
        | "b2b_supply"
        | "facility"
        | "care"
        | "business"
        | "faq"
      care_difficulty_type: "beginner" | "intermediate" | "advanced"
      growth_rate_type: "slow" | "moderate" | "fast"
      humidity_level_type: "low" | "medium" | "high"
      lifespan_type: "annual" | "perennial" | "biennial"
      light_requirement_type:
        | "low"
        | "bright_indirect"
        | "full_sun"
        | "partial_shade"
      mandatory_page_type:
        | "about-us"
        | "cookie-policy"
        | "return-policy"
        | "privacy-policy"
        | "terms-conditions"
        | "shipping-policy"
        | "faq"
        | "contact"
        | "custom"
      shipping_risk_type: "low" | "medium" | "high"
      stock_status_type: "available" | "limited" | "preorder" | "sold_out"
      watering_amount_type: "light" | "moderate" | "heavy"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      article_category: ["portfolio", "knowledge"],
      article_type: [
        "logistics",
        "b2b_supply",
        "facility",
        "care",
        "business",
        "faq",
      ],
      care_difficulty_type: ["beginner", "intermediate", "advanced"],
      growth_rate_type: ["slow", "moderate", "fast"],
      humidity_level_type: ["low", "medium", "high"],
      lifespan_type: ["annual", "perennial", "biennial"],
      light_requirement_type: [
        "low",
        "bright_indirect",
        "full_sun",
        "partial_shade",
      ],
      mandatory_page_type: [
        "about-us",
        "cookie-policy",
        "return-policy",
        "privacy-policy",
        "terms-conditions",
        "shipping-policy",
        "faq",
        "contact",
        "custom",
      ],
      shipping_risk_type: ["low", "medium", "high"],
      stock_status_type: ["available", "limited", "preorder", "sold_out"],
      watering_amount_type: ["light", "moderate", "heavy"],
    },
  },
} as const
