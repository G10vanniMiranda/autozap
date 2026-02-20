export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type LeadStatus = "new" | "contacted" | "won" | "lost";
export type PlanName = "basic" | "pro" | "elite";
export type SubscriptionStatus = "active" | "past_due" | "canceled" | "inactive" | "pending";

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      tenant_members: {
        Row: {
          tenant_id: string;
          user_id: string;
          role: string;
          created_at: string;
        };
        Insert: {
          tenant_id: string;
          user_id: string;
          role?: string;
          created_at?: string;
        };
        Update: {
          role?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          user_id: string;
          full_name: string | null;
          email: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          full_name?: string | null;
          email?: string | null;
          created_at?: string;
        };
        Update: {
          full_name?: string | null;
          email?: string | null;
        };
        Relationships: [];
      };
      bio_pages: {
        Row: {
          tenant_id: string;
          title: string;
          bio: string | null;
          avatar_url: string | null;
          updated_at: string;
        };
        Insert: {
          tenant_id: string;
          title?: string;
          bio?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Update: {
          title?: string;
          bio?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      bio_links: {
        Row: {
          id: string;
          tenant_id: string;
          label: string;
          url: string;
          position: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          label: string;
          url: string;
          position?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          label?: string;
          url?: string;
          position?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      quote_forms: {
        Row: {
          tenant_id: string;
          whatsapp_number: string;
          intro_text: string | null;
          fields: Json;
          redirect_mode: string;
          updated_at: string;
        };
        Insert: {
          tenant_id: string;
          whatsapp_number: string;
          intro_text?: string | null;
          fields?: Json;
          redirect_mode?: string;
          updated_at?: string;
        };
        Update: {
          whatsapp_number?: string;
          intro_text?: string | null;
          fields?: Json;
          redirect_mode?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          tenant_id: string;
          source: string | null;
          name: string;
          phone: string | null;
          message: string | null;
          meta: Json;
          status: LeadStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          source?: string | null;
          name: string;
          phone?: string | null;
          message?: string | null;
          meta?: Json;
          status?: LeadStatus;
          created_at?: string;
        };
        Update: {
          source?: string | null;
          name?: string;
          phone?: string | null;
          message?: string | null;
          meta?: Json;
          status?: LeadStatus;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          tenant_id: string;
          provider: string;
          provider_customer_id: string | null;
          provider_subscription_id: string | null;
          plan: PlanName;
          status: SubscriptionStatus;
          current_period_end: string | null;
          updated_at: string;
        };
        Insert: {
          tenant_id: string;
          provider?: string;
          provider_customer_id?: string | null;
          provider_subscription_id?: string | null;
          plan?: PlanName;
          status?: SubscriptionStatus;
          current_period_end?: string | null;
          updated_at?: string;
        };
        Update: {
          provider?: string;
          provider_customer_id?: string | null;
          provider_subscription_id?: string | null;
          plan?: PlanName;
          status?: SubscriptionStatus;
          current_period_end?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      webhook_events: {
        Row: {
          id: string;
          provider: string;
          external_id: string;
          payload: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          provider: string;
          external_id: string;
          payload: Json;
          created_at?: string;
        };
        Update: {
          payload?: Json;
        };
        Relationships: [];
      };
    };
    Views: {
      public_bio: {
        Row: {
          slug: string;
          title: string;
          bio: string | null;
          avatar_url: string | null;
        };
        Relationships: [];
      };
      public_links: {
        Row: {
          slug: string;
          label: string;
          url: string;
          position: number;
        };
        Relationships: [];
      };
      public_quote_forms: {
        Row: {
          slug: string;
          intro_text: string | null;
          fields: Json;
        };
        Relationships: [];
      };
    };
    Functions: {
      create_public_lead: {
        Args: {
          p_slug: string;
          p_name: string;
          p_phone: string | null;
          p_message: string | null;
          p_meta: Json;
        };
        Returns: {
          whatsapp_number: string;
        }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}

