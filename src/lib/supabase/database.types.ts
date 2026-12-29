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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      ai_generation_logs: {
        Row: {
          created_at: string
          feature: string
          id: string
          input_tokens: number
          model: string | null
          output_tokens: number
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature: string
          id?: string
          input_tokens?: number
          model?: string | null
          output_tokens?: number
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feature?: string
          id?: string
          input_tokens?: number
          model?: string | null
          output_tokens?: number
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      certifications: {
        Row: {
          created_at: string
          credential_id: string | null
          credential_url: string | null
          does_not_expire: boolean
          expiry_date: string | null
          id: string
          issue_date: string | null
          issuer: string | null
          name: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credential_id?: string | null
          credential_url?: string | null
          does_not_expire?: boolean
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          issuer?: string | null
          name: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credential_id?: string | null
          credential_url?: string | null
          does_not_expire?: boolean
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          issuer?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      educations: {
        Row: {
          created_at: string
          degree: string | null
          description: string | null
          end_date: string | null
          field: string | null
          field_of_study: string | null
          id: string
          institution: string
          location: string | null
          school: string | null
          sort_order: number
          start_date: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          degree?: string | null
          description?: string | null
          end_date?: string | null
          field?: string | null
          field_of_study?: string | null
          id?: string
          institution: string
          location?: string | null
          school?: string | null
          sort_order?: number
          start_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          degree?: string | null
          description?: string | null
          end_date?: string | null
          field?: string | null
          field_of_study?: string | null
          id?: string
          institution?: string
          location?: string | null
          school?: string | null
          sort_order?: number
          start_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      experiences: {
        Row: {
          company: string | null
          company_name: string
          created_at: string
          description: string | null
          employment_type: string | null
          end_date: string | null
          id: string
          is_current: boolean
          job_title: string
          location: string | null
          role: string | null
          sort_order: number
          start_date: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          company_name: string
          created_at?: string
          description?: string | null
          employment_type?: string | null
          end_date?: string | null
          id?: string
          is_current?: boolean
          job_title: string
          location?: string | null
          role?: string | null
          sort_order?: number
          start_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company?: string | null
          company_name?: string
          created_at?: string
          description?: string | null
          employment_type?: string | null
          end_date?: string | null
          id?: string
          is_current?: boolean
          job_title?: string
          location?: string | null
          role?: string | null
          sort_order?: number
          start_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      publication_slug_redirects: {
        Row: {
          created_at: string
          id: string
          kind: string
          old_slug: string
          resource_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          old_slug: string
          resource_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          old_slug?: string
          resource_id?: string
          user_id?: string
        }
        Relationships: []
      }
      portfolio_view_counts: {
        Row: {
          publication_id: string
          updated_at: string
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          publication_id: string
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          publication_id?: string
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      portfolio_view_dedup: {
        Row: {
          publication_id: string
          viewed_on: string
          visitor_hash: string
        }
        ComputedFields: never
        Insert: {
          publication_id: string
          viewed_on: string
          visitor_hash: string
        }
        Update: {
          publication_id?: string
          viewed_on?: string
          visitor_hash?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          bucket_path: string
          category: string
          created_at: string
          id: string
          mime_type: string
          original_name: string
          size_bytes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bucket_path: string
          category?: string
          created_at?: string
          id?: string
          mime_type: string
          original_name: string
          size_bytes: number
          user_id: string
        }
        Update: {
          bucket_path?: string
          category?: string
          created_at?: string
          id?: string
          mime_type?: string
          original_name?: string
          size_bytes?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          certifications: string[]
          contact_email: string | null
          created_at: string
          email: string | null
          first_name: string | null
          headline: string | null
          id: string
          languages: string[]
          last_name: string | null
          location: string | null
          projects_text: string | null
          public_slug: string | null
          skills: string[]
          social_links: string[]
          summary: string | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          certifications?: string[]
          contact_email?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          headline?: string | null
          id: string
          languages?: string[]
          last_name?: string | null
          location?: string | null
          projects_text?: string | null
          public_slug?: string | null
          skills?: string[]
          social_links?: string[]
          summary?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          avatar_path?: string | null
          certifications?: string[]
          contact_email?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          headline?: string | null
          id?: string
          languages?: string[]
          last_name?: string | null
          location?: string | null
          projects_text?: string | null
          public_slug?: string | null
          skills?: string[]
          social_links?: string[]
          summary?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          image_path: string | null
          is_featured: boolean
          project_url: string | null
          repository_url: string | null
          role: string | null
          sort_order: number
          start_date: string | null
          technologies: string[]
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          image_path?: string | null
          is_featured?: boolean
          project_url?: string | null
          repository_url?: string | null
          role?: string | null
          sort_order?: number
          start_date?: string | null
          technologies?: string[]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          image_path?: string | null
          is_featured?: boolean
          project_url?: string | null
          repository_url?: string | null
          role?: string | null
          sort_order?: number
          start_date?: string | null
          technologies?: string[]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      resume_sections: {
        Row: {
          content_overrides: NonNullable<Json>
          created_at: string
          id: string
          is_visible: boolean
          resume_id: string
          section_key: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_overrides?: NonNullable<Json>
          created_at?: string
          id?: string
          is_visible?: boolean
          resume_id: string
          section_key: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          content_overrides?: NonNullable<Json>
          created_at?: string
          id?: string
          is_visible?: boolean
          resume_id?: string
          section_key?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resume_sections_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      resumes: {
        Row: {
          configuration: NonNullable<Json>
          content: NonNullable<Json>
          created_at: string
          id: string
          is_primary: boolean
          is_public: boolean
          name: string
          public_content: Json | null
          public_slug: string | null
          published_at: string | null
          published_snapshot: Json | null
          purpose: string
          slug: string | null
          target_role: string | null
          template: string
          template_id: string | null
          updated_at: string
          user_id: string
          visibility: Database["public"]["Enums"]["publication_visibility"]
        }
        ComputedFields: never
        Insert: {
          configuration?: NonNullable<Json>
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          is_primary?: boolean
          is_public?: boolean
          name: string
          public_content?: Json | null
          public_slug?: string | null
          published_at?: string | null
          published_snapshot?: Json | null
          purpose?: string
          slug?: string | null
          target_role?: string | null
          template?: string
          template_id?: string | null
          updated_at?: string
          user_id: string
          visibility?: Database["public"]["Enums"]["publication_visibility"]
        }
        Update: {
          configuration?: NonNullable<Json>
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          is_primary?: boolean
          is_public?: boolean
          name?: string
          public_content?: Json | null
          public_slug?: string | null
          published_at?: string | null
          published_snapshot?: Json | null
          purpose?: string
          slug?: string | null
          target_role?: string | null
          template?: string
          template_id?: string | null
          updated_at?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["publication_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "resumes_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "template_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      skills: {
        Row: {
          category: string | null
          created_at: string
          id: string
          name: string
          proficiency: string | null
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          name: string
          proficiency?: string | null
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          name?: string
          proficiency?: string | null
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscription_accounts: {
        Row: {
          billing_provider: string | null
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          provider_customer_id: string | null
          provider_subscription_id: string | null
          status: Database["public"]["Enums"]["subscription_status"]
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billing_provider?: string | null
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: Database["public"]["Enums"]["subscription_status"]
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_provider?: string | null
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: Database["public"]["Enums"]["subscription_status"]
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      template_catalog: {
        Row: {
          category: string
          created_at: string
          definition: NonNullable<Json>
          description: string | null
          id: string
          is_active: boolean
          name: string
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          definition?: NonNullable<Json>
          description?: string | null
          id: string
          is_active?: boolean
          name: string
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          version?: number
        }
        Update: {
          category?: string
          created_at?: string
          definition?: NonNullable<Json>
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      website_publications: {
        Row: {
          created_at: string
          draft_content: NonNullable<Json>
          id: string
          password_hash: string | null
          published_at: string | null
          published_snapshot: Json | null
          selected_sections: NonNullable<Json>
          slug: string
          theme: string
          theme_configuration: NonNullable<Json>
          title: string | null
          updated_at: string
          user_id: string
          visibility: Database["public"]["Enums"]["publication_visibility"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draft_content?: NonNullable<Json>
          id?: string
          password_hash?: string | null
          published_at?: string | null
          published_snapshot?: Json | null
          selected_sections?: NonNullable<Json>
          slug: string
          theme?: string
          theme_configuration?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id: string
          visibility?: Database["public"]["Enums"]["publication_visibility"]
        }
        Update: {
          created_at?: string
          draft_content?: NonNullable<Json>
          id?: string
          password_hash?: string | null
          published_at?: string | null
          published_snapshot?: Json | null
          selected_sections?: NonNullable<Json>
          slug?: string
          theme?: string
          theme_configuration?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["publication_visibility"]
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      career_asset_is_published: { Args: { p_name: string }; Returns: boolean }
      nexfolio_parse_date: { Args: { p_value: string }; Returns: string }
      record_portfolio_view: { Args: { p_slug: string; p_visitor_hash: string }; Returns: undefined }
      resolve_public_slug: { Args: { p_kind: string; p_slug: string }; Returns: string | null }
      save_master_profile: {
        Args: {
          p_educations?: Json
          p_experiences?: Json
          p_profile: Json
          p_projects?: Json
        }
        Returns: undefined
      }
      set_publication_slug: {
        Args: { p_kind: string; p_resource_id: string; p_slug: string }
        Returns: string
      }
    }
    Enums: {
      publication_visibility:
        | "private"
        | "public"
        | "unlisted"
        | "password_protected"
      subscription_status:
        | "inactive"
        | "trialing"
        | "active"
        | "past_due"
        | "canceled"
        | "expired"
      subscription_tier: "free" | "premium"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      publication_visibility: [
        "private",
        "public",
        "unlisted",
        "password_protected",
      ],
      subscription_status: [
        "inactive",
        "trialing",
        "active",
        "past_due",
        "canceled",
        "expired",
      ],
      subscription_tier: ["free", "premium"],
    },
  },
} as const
