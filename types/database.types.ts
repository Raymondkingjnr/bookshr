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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      bids: {
        Row: {
          amount: number
          bidder_id: string
          book_id: string
          created_at: string
          id: string
        }
        Insert: {
          amount: number
          bidder_id: string
          book_id: string
          created_at?: string
          id?: string
        }
        Update: {
          amount?: number
          bidder_id?: string
          book_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bids_bidder_id_fkey"
            columns: ["bidder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bids_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "book_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bids_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      book_clubs: {
        Row: {
          created_at: string
          description: string | null
          founder_id: string
          id: string
          meeting_location: string | null
          membership_fee: number
          membership_limit: number | null
          name: string
          socials: Json
          state: Database["public"]["Enums"]["nigerian_state"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          founder_id: string
          id?: string
          meeting_location?: string | null
          membership_fee?: number
          membership_limit?: number | null
          name: string
          socials?: Json
          state: Database["public"]["Enums"]["nigerian_state"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          founder_id?: string
          id?: string
          meeting_location?: string | null
          membership_fee?: number
          membership_limit?: number | null
          name?: string
          socials?: Json
          state?: Database["public"]["Enums"]["nigerian_state"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_clubs_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      books: {
        Row: {
          auction_closed_at: string | null
          auction_ends_at: string | null
          author: string
          cover_url: string | null
          created_at: string
          description: string | null
          exchange_period_days: number | null
          id: string
          listing_type: Database["public"]["Enums"]["listing_type"]
          owner_id: string
          start_bid: number | null
          state: Database["public"]["Enums"]["nigerian_state"] | null
          status: Database["public"]["Enums"]["book_status"]
          title: string
          updated_at: string
          winner_id: string | null
          winning_bid: number | null
        }
        Insert: {
          auction_closed_at?: string | null
          auction_ends_at?: string | null
          author: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          exchange_period_days?: number | null
          id?: string
          listing_type: Database["public"]["Enums"]["listing_type"]
          owner_id: string
          start_bid?: number | null
          state?: Database["public"]["Enums"]["nigerian_state"] | null
          status?: Database["public"]["Enums"]["book_status"]
          title: string
          updated_at?: string
          winner_id?: string | null
          winning_bid?: number | null
        }
        Update: {
          auction_closed_at?: string | null
          auction_ends_at?: string | null
          author?: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          exchange_period_days?: number | null
          id?: string
          listing_type?: Database["public"]["Enums"]["listing_type"]
          owner_id?: string
          start_bid?: number | null
          state?: Database["public"]["Enums"]["nigerian_state"] | null
          status?: Database["public"]["Enums"]["book_status"]
          title?: string
          updated_at?: string
          winner_id?: string | null
          winning_bid?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "books_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      club_finished_books: {
        Row: {
          added_by: string | null
          author: string
          club_id: string
          created_at: string
          finished_on: string
          id: string
          title: string
        }
        Insert: {
          added_by?: string | null
          author: string
          club_id: string
          created_at?: string
          finished_on?: string
          id?: string
          title: string
        }
        Update: {
          added_by?: string | null
          author?: string
          club_id?: string
          created_at?: string
          finished_on?: string
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_finished_books_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_finished_books_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "book_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_finished_books_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "club_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      club_members: {
        Row: {
          club_id: string
          created_at: string
          joined_at: string | null
          paid_at: string | null
          status: Database["public"]["Enums"]["membership_status"]
          user_id: string
        }
        Insert: {
          club_id: string
          created_at?: string
          joined_at?: string | null
          paid_at?: string | null
          status?: Database["public"]["Enums"]["membership_status"]
          user_id: string
        }
        Update: {
          club_id?: string
          created_at?: string
          joined_at?: string | null
          paid_at?: string | null
          status?: Database["public"]["Enums"]["membership_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_members_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "book_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_members_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "club_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exchanges: {
        Row: {
          completed_at: string | null
          created_at: string
          due_at: string | null
          id: string
          message: string | null
          offered_book_id: string
          owner_id: string
          period_days: number
          requested_book_id: string
          requester_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["exchange_status"]
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          message?: string | null
          offered_book_id: string
          owner_id: string
          period_days: number
          requested_book_id: string
          requester_id: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["exchange_status"]
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          message?: string | null
          offered_book_id?: string
          owner_id?: string
          period_days?: number
          requested_book_id?: string
          requester_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["exchange_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchanges_offered_book_id_fkey"
            columns: ["offered_book_id"]
            isOneToOne: false
            referencedRelation: "book_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_offered_book_id_fkey"
            columns: ["offered_book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_requested_book_id_fkey"
            columns: ["requested_book_id"]
            isOneToOne: false
            referencedRelation: "book_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_requested_book_id_fkey"
            columns: ["requested_book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          actor_id: string | null
          book_id: string | null
          created_at: string
          exchange_id: string | null
          id: string
          read_at: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          actor_id?: string | null
          book_id?: string | null
          created_at?: string
          exchange_id?: string | null
          id?: string
          read_at?: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          actor_id?: string | null
          book_id?: string | null
          created_at?: string
          exchange_id?: string | null
          id?: string
          read_at?: string | null
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "book_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_exchange_id_fkey"
            columns: ["exchange_id"]
            isOneToOne: false
            referencedRelation: "exchange_details"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_exchange_id_fkey"
            columns: ["exchange_id"]
            isOneToOne: false
            referencedRelation: "exchanges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          phone_number: string | null
          socials: Json
          state: Database["public"]["Enums"]["nigerian_state"] | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id: string
          phone_number?: string | null
          socials?: Json
          state?: Database["public"]["Enums"]["nigerian_state"] | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          phone_number?: string | null
          socials?: Json
          state?: Database["public"]["Enums"]["nigerian_state"] | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      book_listings: {
        Row: {
          auction_closed_at: string | null
          auction_ends_at: string | null
          auction_is_live: boolean | null
          author: string | null
          bid_count: number | null
          cover_url: string | null
          created_at: string | null
          description: string | null
          exchange_period_days: number | null
          highest_bid: number | null
          id: string | null
          listing_type: Database["public"]["Enums"]["listing_type"] | null
          owner_id: string | null
          owner_name: string | null
          owner_state: Database["public"]["Enums"]["nigerian_state"] | null
          start_bid: number | null
          status: Database["public"]["Enums"]["book_status"] | null
          title: string | null
          updated_at: string | null
          winner_id: string | null
          winning_bid: number | null
        }
        Relationships: [
          {
            foreignKeyName: "books_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      club_overview: {
        Row: {
          created_at: string | null
          description: string | null
          founder_id: string | null
          founder_name: string | null
          id: string | null
          is_full: boolean | null
          meeting_location: string | null
          member_count: number | null
          membership_fee: number | null
          membership_limit: number | null
          name: string | null
          socials: Json | null
          state: Database["public"]["Enums"]["nigerian_state"] | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "book_clubs_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_details: {
        Row: {
          completed_at: string | null
          created_at: string | null
          due_at: string | null
          id: string | null
          is_overdue: boolean | null
          message: string | null
          offered_book_author: string | null
          offered_book_id: string | null
          offered_book_title: string | null
          owner_id: string | null
          period_days: number | null
          requested_book_author: string | null
          requested_book_id: string | null
          requested_book_title: string | null
          requester_id: string | null
          responded_at: string | null
          status: Database["public"]["Enums"]["exchange_status"] | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exchanges_offered_book_id_fkey"
            columns: ["offered_book_id"]
            isOneToOne: false
            referencedRelation: "book_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_offered_book_id_fkey"
            columns: ["offered_book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_requested_book_id_fkey"
            columns: ["requested_book_id"]
            isOneToOne: false
            referencedRelation: "book_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_requested_book_id_fkey"
            columns: ["requested_book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchanges_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      cancel_exchange: {
        Args: { p_exchange_id: string }
        Returns: {
          completed_at: string | null
          created_at: string
          due_at: string | null
          id: string
          message: string | null
          offered_book_id: string
          owner_id: string
          period_days: number
          requested_book_id: string
          requester_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["exchange_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "exchanges"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      close_ended_auctions: { Args: never; Returns: number }
      complete_exchange: {
        Args: { p_exchange_id: string }
        Returns: {
          completed_at: string | null
          created_at: string
          due_at: string | null
          id: string
          message: string | null
          offered_book_id: string
          owner_id: string
          period_days: number
          requested_book_id: string
          requester_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["exchange_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "exchanges"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      confirm_club_payment: {
        Args: { p_club_id: string; p_user_id: string }
        Returns: {
          club_id: string
          created_at: string
          joined_at: string | null
          paid_at: string | null
          status: Database["public"]["Enums"]["membership_status"]
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "club_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reject_club_request: {
        Args: { p_club_id: string; p_user_id: string }
        Returns: {
          club_id: string
          created_at: string
          joined_at: string | null
          paid_at: string | null
          status: Database["public"]["Enums"]["membership_status"]
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "club_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      respond_to_exchange: {
        Args: { p_accept: boolean; p_exchange_id: string }
        Returns: {
          completed_at: string | null
          created_at: string
          due_at: string | null
          id: string
          message: string | null
          offered_book_id: string
          owner_id: string
          period_days: number
          requested_book_id: string
          requester_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["exchange_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "exchanges"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      book_status: "available" | "on_exchange" | "sold" | "withdrawn"
      exchange_status:
        | "pending"
        | "accepted"
        | "declined"
        | "cancelled"
        | "completed"
      listing_type: "exchange" | "auction"
      membership_status: "pending_payment" | "active" | "rejected"
      nigerian_state:
        | "Abia"
        | "Adamawa"
        | "Akwa Ibom"
        | "Anambra"
        | "Bauchi"
        | "Bayelsa"
        | "Benue"
        | "Borno"
        | "Cross River"
        | "Delta"
        | "Ebonyi"
        | "Edo"
        | "Ekiti"
        | "Enugu"
        | "Gombe"
        | "Imo"
        | "Jigawa"
        | "Kaduna"
        | "Kano"
        | "Katsina"
        | "Kebbi"
        | "Kogi"
        | "Kwara"
        | "Lagos"
        | "Nasarawa"
        | "Niger"
        | "Ogun"
        | "Ondo"
        | "Osun"
        | "Oyo"
        | "Plateau"
        | "Rivers"
        | "Sokoto"
        | "Taraba"
        | "Yobe"
        | "Zamfara"
        | "FCT"
      notification_type:
        | "exchange_requested"
        | "exchange_accepted"
        | "exchange_declined"
        | "bid_placed"
        | "auction_won"
        | "auction_sold"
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
      book_status: ["available", "on_exchange", "sold", "withdrawn"],
      exchange_status: [
        "pending",
        "accepted",
        "declined",
        "cancelled",
        "completed",
      ],
      listing_type: ["exchange", "auction"],
      membership_status: ["pending_payment", "active", "rejected"],
      nigerian_state: [
        "Abia",
        "Adamawa",
        "Akwa Ibom",
        "Anambra",
        "Bauchi",
        "Bayelsa",
        "Benue",
        "Borno",
        "Cross River",
        "Delta",
        "Ebonyi",
        "Edo",
        "Ekiti",
        "Enugu",
        "Gombe",
        "Imo",
        "Jigawa",
        "Kaduna",
        "Kano",
        "Katsina",
        "Kebbi",
        "Kogi",
        "Kwara",
        "Lagos",
        "Nasarawa",
        "Niger",
        "Ogun",
        "Ondo",
        "Osun",
        "Oyo",
        "Plateau",
        "Rivers",
        "Sokoto",
        "Taraba",
        "Yobe",
        "Zamfara",
        "FCT",
      ],
      notification_type: [
        "exchange_requested",
        "exchange_accepted",
        "exchange_declined",
        "bid_placed",
        "auction_won",
        "auction_sold",
      ],
    },
  },
} as const
