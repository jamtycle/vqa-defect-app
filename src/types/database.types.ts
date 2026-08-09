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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_model: {
        Row: {
          created_at: string
          default_config: Json
          deleted_at: string | null
          description: string
          id: string
          metadata: Json
          model_code: string
          model_name: string
          requires_training: boolean
          update_at: string | null
        }
        Insert: {
          created_at?: string
          default_config?: Json
          deleted_at?: string | null
          description: string
          id?: string
          metadata?: Json
          model_code: string
          model_name: string
          requires_training?: boolean
          update_at?: string | null
        }
        Update: {
          created_at?: string
          default_config?: Json
          deleted_at?: string | null
          description?: string
          id?: string
          metadata?: Json
          model_code?: string
          model_name?: string
          requires_training?: boolean
          update_at?: string | null
        }
        Relationships: []
      }
      ai_model_train: {
        Row: {
          company_id: string
          created_at: string
          deleted_at: string | null
          id: string
          model_config: Json
          model_id: string
          model_path: string
          part_id: string | null
          total_train_time_ms: number
          update_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          model_config: Json
          model_id: string
          model_path: string
          part_id?: string | null
          total_train_time_ms: number
          update_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          model_config?: Json
          model_id?: string
          model_path?: string
          part_id?: string | null
          total_train_time_ms?: number
          update_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_train_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_model_train_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_model"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_model_train_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "part"
            referencedColumns: ["id"]
          },
        ]
      }
      company: {
        Row: {
          company_name: string
          created_at: string
          deleted_at: string | null
          id: string
          update_at: string | null
        }
        Insert: {
          company_name: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          update_at?: string | null
        }
        Update: {
          company_name?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          update_at?: string | null
        }
        Relationships: []
      }
      company_camera: {
        Row: {
          camera_name: string
          camera_serial: string
          created_at: string
          deleted_at: string | null
          directory_path: string
          enable: boolean
          id: string
          update_at: string | null
        }
        Insert: {
          camera_name: string
          camera_serial: string
          created_at?: string
          deleted_at?: string | null
          directory_path: string
          enable?: boolean
          id?: string
          update_at?: string | null
        }
        Update: {
          camera_name?: string
          camera_serial?: string
          created_at?: string
          deleted_at?: string | null
          directory_path?: string
          enable?: boolean
          id?: string
          update_at?: string | null
        }
        Relationships: []
      }
      embeddings: {
        Row: {
          id: string
          model_train_id: string
          part_id: string
          value: string | null
        }
        Insert: {
          id?: string
          model_train_id: string
          part_id: string
          value?: string | null
        }
        Update: {
          id?: string
          model_train_id?: string
          part_id?: string
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "embeddings_model_train_id_fkey"
            columns: ["model_train_id"]
            isOneToOne: false
            referencedRelation: "ai_model_train"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "embeddings_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "part"
            referencedColumns: ["id"]
          },
        ]
      }
      logs: {
        Row: {
          content: Json
          created_at: string | null
          id: number
          log_level: string
        }
        Insert: {
          content: Json
          created_at?: string | null
          id?: number
          log_level: string
        }
        Update: {
          content?: Json
          created_at?: string | null
          id?: number
          log_level?: string
        }
        Relationships: []
      }
      part: {
        Row: {
          company_id: string
          config: Json
          created_at: string
          created_user_id: string | null
          deleted_at: string | null
          enable: boolean | null
          id: string
          part_name: string
          pipeline_id: string | null
          update_at: string | null
        }
        Insert: {
          company_id: string
          config?: Json
          created_at?: string
          created_user_id?: string | null
          deleted_at?: string | null
          enable?: boolean | null
          id?: string
          part_name: string
          pipeline_id?: string | null
          update_at?: string | null
        }
        Update: {
          company_id?: string
          config?: Json
          created_at?: string
          created_user_id?: string | null
          deleted_at?: string | null
          enable?: boolean | null
          id?: string
          part_name?: string
          pipeline_id?: string | null
          update_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "part_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipeline"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline: {
        Row: {
          company_id: string
          created_at: string
          deleted_at: string | null
          id: string
          name: string
          update_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          name: string
          update_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          name?: string
          update_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_step: {
        Row: {
          config: Json
          id: string
          model_id: string
          pipeline_id: string
          step_order: number
        }
        Insert: {
          config?: Json
          id?: string
          model_id: string
          pipeline_id: string
          step_order: number
        }
        Update: {
          config?: Json
          id?: string
          model_id?: string
          pipeline_id?: string
          step_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_step_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_model"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_step_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipeline"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_process: {
        Row: {
          end_datetime: string | null
          frequency_ms: number
          id: string
          model_train_id: string | null
          name: string | null
          part_id: string
          pipeline_id: string | null
          start_datetime: string
        }
        Insert: {
          end_datetime?: string | null
          frequency_ms?: number
          id?: string
          model_train_id?: string | null
          name?: string | null
          part_id: string
          pipeline_id?: string | null
          start_datetime?: string
        }
        Update: {
          end_datetime?: string | null
          frequency_ms?: number
          id?: string
          model_train_id?: string | null
          name?: string | null
          part_id?: string
          pipeline_id?: string | null
          start_datetime?: string
        }
        Relationships: [
          {
            foreignKeyName: "prediction_process_model_train_id_fkey"
            columns: ["model_train_id"]
            isOneToOne: false
            referencedRelation: "ai_model_train"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prediction_process_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "part"
            referencedColumns: ["id"]
          },
        ]
      }
      process_images: {
        Row: {
          confidence: number
          created_at: string | null
          id: number
          image_path: string
          label: string | null
          process_id: string
          raw_result: Json
        }
        Insert: {
          confidence: number
          created_at?: string | null
          id?: number
          image_path: string
          label?: string | null
          process_id: string
          raw_result: Json
        }
        Update: {
          confidence?: number
          created_at?: string | null
          id?: number
          image_path?: string
          label?: string | null
          process_id?: string
          raw_result?: Json
        }
        Relationships: [
          {
            foreignKeyName: "process_images_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "prediction_process"
            referencedColumns: ["id"]
          },
        ]
      }
      train_job: {
        Row: {
          created_at: string
          error: string | null
          id: string
          model_id: string
          model_train_id: string | null
          part_id: string
          sample_prefix: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          model_id: string
          model_train_id?: string | null
          part_id: string
          sample_prefix?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          model_id?: string
          model_train_id?: string | null
          part_id?: string
          sample_prefix?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "train_job_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_model"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "train_job_model_train_id_fkey"
            columns: ["model_train_id"]
            isOneToOne: false
            referencedRelation: "ai_model_train"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "train_job_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "part"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
