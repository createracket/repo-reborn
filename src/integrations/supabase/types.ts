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
      admin_tasks: {
        Row: {
          created_at: string
          due_date: string | null
          id: string
          link_url: string | null
          linked_users: NonNullable<Json>
          notes: string | null
          position: number
          related_label: string | null
          sort_order: number
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_date?: string | null
          id?: string
          link_url?: string | null
          linked_users?: NonNullable<Json>
          notes?: string | null
          position?: number
          related_label?: string | null
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          due_date?: string | null
          id?: string
          link_url?: string | null
          linked_users?: NonNullable<Json>
          notes?: string | null
          position?: number
          related_label?: string | null
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      brief_form_config: {
        Row: {
          config: NonNullable<Json>
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      brief_interests: {
        Row: {
          brief_id: string
          brief_source: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brief_id: string
          brief_source: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          brief_id?: string
          brief_source?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      campaign_brief_shares: {
        Row: {
          brief_id: string
          brief_source: string
          created_at: string
          created_by: string | null
          id: string
          target_email: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          brief_id: string
          brief_source: string
          created_at?: string
          created_by?: string | null
          id?: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Update: {
          brief_id?: string
          brief_source?: string
          created_at?: string
          created_by?: string | null
          id?: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      campaign_briefs: {
        Row: {
          artist_archetypes: string[]
          brand_archetypes: string[]
          brief_file_name: string | null
          brief_file_path: string | null
          brief_file_size: number | null
          brief_link: string | null
          budget: number | null
          campaign_id: string | null
          collaboration_types: string[]
          contact_email: string | null
          core_values: string[]
          created_at: string
          currency: string | null
          description: string
          display_order: number
          id: string
          linked_report_id: string | null
          linked_roster_id: string | null
          published: boolean
          published_at: string | null
          status: string
          target_audience: string | null
          thumb_frame: Json | null
          thumbnail_url: string | null
          timeline: string | null
          title: string
          transparency: string | null
          user_id: string
          visible_to_free: boolean
        }
        ComputedFields: never
        Insert: {
          artist_archetypes?: string[]
          brand_archetypes?: string[]
          brief_file_name?: string | null
          brief_file_path?: string | null
          brief_file_size?: number | null
          brief_link?: string | null
          budget?: number | null
          campaign_id?: string | null
          collaboration_types?: string[]
          contact_email?: string | null
          core_values?: string[]
          created_at?: string
          currency?: string | null
          description?: string
          display_order?: number
          id?: string
          linked_report_id?: string | null
          linked_roster_id?: string | null
          published?: boolean
          published_at?: string | null
          status?: string
          target_audience?: string | null
          thumb_frame?: Json | null
          thumbnail_url?: string | null
          timeline?: string | null
          title: string
          transparency?: string | null
          user_id: string
          visible_to_free?: boolean
        }
        Update: {
          artist_archetypes?: string[]
          brand_archetypes?: string[]
          brief_file_name?: string | null
          brief_file_path?: string | null
          brief_file_size?: number | null
          brief_link?: string | null
          budget?: number | null
          campaign_id?: string | null
          collaboration_types?: string[]
          contact_email?: string | null
          core_values?: string[]
          created_at?: string
          currency?: string | null
          description?: string
          display_order?: number
          id?: string
          linked_report_id?: string | null
          linked_roster_id?: string | null
          published?: boolean
          published_at?: string | null
          status?: string
          target_audience?: string | null
          thumb_frame?: Json | null
          thumbnail_url?: string | null
          timeline?: string | null
          title?: string
          transparency?: string | null
          user_id?: string
          visible_to_free?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "campaign_briefs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_briefs_linked_report_id_fkey"
            columns: ["linked_report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_briefs_linked_report_id_fkey"
            columns: ["linked_report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_briefs_linked_roster_id_fkey"
            columns: ["linked_roster_id"]
            isOneToOne: false
            referencedRelation: "public_rosters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_briefs_linked_roster_id_fkey"
            columns: ["linked_roster_id"]
            isOneToOne: false
            referencedRelation: "rosters"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_access_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          report_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          report_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_access_leads_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_access_leads_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_creators: {
        Row: {
          avatar_url: string | null
          category: string | null
          created_at: string
          extra_posting_dates: string[]
          handle: string | null
          id: string
          location: string | null
          name: string
          position: number
          posting_date: string | null
          report_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          category?: string | null
          created_at?: string
          extra_posting_dates?: string[]
          handle?: string | null
          id?: string
          location?: string | null
          name?: string
          position?: number
          posting_date?: string | null
          report_id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          category?: string | null
          created_at?: string
          extra_posting_dates?: string[]
          handle?: string | null
          id?: string
          location?: string | null
          name?: string
          position?: number
          posting_date?: string | null
          report_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_creators_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_creators_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_dismissed_posts: {
        Row: {
          created_at: string
          id: string
          post_key: string
          report_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_key: string
          report_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_key?: string
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_dismissed_posts_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_dismissed_posts_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_idea_settings: {
        Row: {
          accept_submissions: boolean
          report_id: string
        }
        ComputedFields: never
        Insert: {
          accept_submissions?: boolean
          report_id: string
        }
        Update: {
          accept_submissions?: boolean
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_idea_settings_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: true
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_idea_settings_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: true
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_idea_submissions: {
        Row: {
          accepted: boolean
          author_name: string | null
          body: string
          category: string
          channels: string[]
          created_at: string
          id: string
          report_id: string
          target_date: string | null
          target_month: string | null
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean
          author_name?: string | null
          body: string
          category: string
          channels?: string[]
          created_at?: string
          id?: string
          report_id: string
          target_date?: string | null
          target_month?: string | null
        }
        Update: {
          accepted?: boolean
          author_name?: string | null
          body?: string
          category?: string
          channels?: string[]
          created_at?: string
          id?: string
          report_id?: string
          target_date?: string | null
          target_month?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_idea_submissions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_idea_submissions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_listening_links: {
        Row: {
          created_at: string
          report_id: string
          scan_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          report_id: string
          scan_id: string
        }
        Update: {
          created_at?: string
          report_id?: string
          scan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_listening_links_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_listening_links_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_listening_links_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "social_listening_scans"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_listening_settings: {
        Row: {
          disclaimer: string
          report_id: string
        }
        ComputedFields: never
        Insert: {
          disclaimer?: string
          report_id: string
        }
        Update: {
          disclaimer?: string
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_listening_settings_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: true
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_report_listening_settings_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: true
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_report_posts: {
        Row: {
          account_synced_at: string | null
          age_restricted: boolean
          auto_added: boolean
          brand_channels: NonNullable<Json>
          brand_tag: string | null
          caption: string | null
          co_posters: NonNullable<Json>
          comments: number | null
          created_at: string
          creator_id: string
          engagement_rate_pct: number | null
          extra_mention: boolean
          featured_comments: NonNullable<Json>
          followers: number | null
          hashtags: string[]
          id: string
          interaction_pct: number | null
          is_repost: boolean
          is_story: boolean
          is_trial: boolean
          likes: number | null
          metrics_updated_at: string | null
          new_followers: number | null
          platform: string
          position: number
          post_url: string | null
          posted_at: string | null
          reach_pct: number | null
          saves: number | null
          sentiment_score: number | null
          shares: number | null
          thumbnail_url: string | null
          updated_at: string
          views: number | null
          watch_time_hours: number | null
        }
        ComputedFields: never
        Insert: {
          account_synced_at?: string | null
          age_restricted?: boolean
          auto_added?: boolean
          brand_channels?: NonNullable<Json>
          brand_tag?: string | null
          caption?: string | null
          co_posters?: NonNullable<Json>
          comments?: number | null
          created_at?: string
          creator_id: string
          engagement_rate_pct?: number | null
          extra_mention?: boolean
          featured_comments?: NonNullable<Json>
          followers?: number | null
          hashtags?: string[]
          id?: string
          interaction_pct?: number | null
          is_repost?: boolean
          is_story?: boolean
          is_trial?: boolean
          likes?: number | null
          metrics_updated_at?: string | null
          new_followers?: number | null
          platform?: string
          position?: number
          post_url?: string | null
          posted_at?: string | null
          reach_pct?: number | null
          saves?: number | null
          sentiment_score?: number | null
          shares?: number | null
          thumbnail_url?: string | null
          updated_at?: string
          views?: number | null
          watch_time_hours?: number | null
        }
        Update: {
          account_synced_at?: string | null
          age_restricted?: boolean
          auto_added?: boolean
          brand_channels?: NonNullable<Json>
          brand_tag?: string | null
          caption?: string | null
          co_posters?: NonNullable<Json>
          comments?: number | null
          created_at?: string
          creator_id?: string
          engagement_rate_pct?: number | null
          extra_mention?: boolean
          featured_comments?: NonNullable<Json>
          followers?: number | null
          hashtags?: string[]
          id?: string
          interaction_pct?: number | null
          is_repost?: boolean
          is_story?: boolean
          is_trial?: boolean
          likes?: number | null
          metrics_updated_at?: string | null
          new_followers?: number | null
          platform?: string
          position?: number
          post_url?: string | null
          posted_at?: string | null
          reach_pct?: number | null
          saves?: number | null
          sentiment_score?: number | null
          shares?: number | null
          thumbnail_url?: string | null
          updated_at?: string
          views?: number | null
          watch_time_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_report_posts_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_creators"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_reports: {
        Row: {
          access_code: string | null
          access_code_label: string | null
          auto_pull_end: string | null
          auto_pull_last_result: Json | null
          auto_pull_last_run: string | null
          auto_pull_lease_until: string | null
          auto_pull_posts: boolean
          auto_pull_start: string | null
          auto_refresh_monthly: boolean
          brand_email: string | null
          calendar_events: NonNullable<Json>
          campaign_id: string | null
          categories: string[]
          client_email: string | null
          created_at: string
          custom_links: NonNullable<Json>
          data_feed_key: string | null
          description: string | null
          header_image_url: string | null
          hide_categories: boolean
          hide_creator_count: boolean
          id: string
          owner_id: string
          profile_image_url: string | null
          published: boolean
          published_at: string | null
          show_calendar: boolean
          slug: string
          source_roster_id: string | null
          template: string
          thumb_frame: Json | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          access_code_label?: string | null
          auto_pull_end?: string | null
          auto_pull_last_result?: Json | null
          auto_pull_last_run?: string | null
          auto_pull_lease_until?: string | null
          auto_pull_posts?: boolean
          auto_pull_start?: string | null
          auto_refresh_monthly?: boolean
          brand_email?: string | null
          calendar_events?: NonNullable<Json>
          campaign_id?: string | null
          categories?: string[]
          client_email?: string | null
          created_at?: string
          custom_links?: NonNullable<Json>
          data_feed_key?: string | null
          description?: string | null
          header_image_url?: string | null
          hide_categories?: boolean
          hide_creator_count?: boolean
          id?: string
          owner_id: string
          profile_image_url?: string | null
          published?: boolean
          published_at?: string | null
          show_calendar?: boolean
          slug: string
          source_roster_id?: string | null
          template?: string
          thumb_frame?: Json | null
          title?: string
          updated_at?: string
        }
        Update: {
          access_code?: string | null
          access_code_label?: string | null
          auto_pull_end?: string | null
          auto_pull_last_result?: Json | null
          auto_pull_last_run?: string | null
          auto_pull_lease_until?: string | null
          auto_pull_posts?: boolean
          auto_pull_start?: string | null
          auto_refresh_monthly?: boolean
          brand_email?: string | null
          calendar_events?: NonNullable<Json>
          campaign_id?: string | null
          categories?: string[]
          client_email?: string | null
          created_at?: string
          custom_links?: NonNullable<Json>
          data_feed_key?: string | null
          description?: string | null
          header_image_url?: string | null
          hide_categories?: boolean
          hide_creator_count?: boolean
          id?: string
          owner_id?: string
          profile_image_url?: string | null
          published?: boolean
          published_at?: string | null
          show_calendar?: boolean
          slug?: string
          source_roster_id?: string | null
          template?: string
          thumb_frame?: Json | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_reports_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_reports_source_roster_id_fkey"
            columns: ["source_roster_id"]
            isOneToOne: false
            referencedRelation: "public_rosters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_reports_source_roster_id_fkey"
            columns: ["source_roster_id"]
            isOneToOne: false
            referencedRelation: "rosters"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          client_name: string | null
          created_at: string
          display_order: number
          id: string
          notes: string | null
          owner_id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          created_at?: string
          display_order?: number
          id?: string
          notes?: string | null
          owner_id?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          client_name?: string | null
          created_at?: string
          display_order?: number
          id?: string
          notes?: string | null
          owner_id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      community_profiles: {
        Row: {
          account_type: string
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string
          id: string
          is_published: boolean
          location: string | null
          socials: NonNullable<Json>
          tagline: string | null
          values: string[]
        }
        ComputedFields: never
        Insert: {
          account_type: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name: string
          id?: string
          is_published?: boolean
          location?: string | null
          socials?: NonNullable<Json>
          tagline?: string | null
          values?: string[]
        }
        Update: {
          account_type?: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string
          id?: string
          is_published?: boolean
          location?: string | null
          socials?: NonNullable<Json>
          tagline?: string | null
          values?: string[]
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          message: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          message: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          message?: string
          name?: string
        }
        Relationships: []
      }
      creator_connect_links: {
        Row: {
          created_at: string
          created_by: string | null
          creator_id: string
          id: string
          token: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          creator_id: string
          id?: string
          token: string
          viewed_at?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          creator_id?: string
          id?: string
          token?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_connect_links_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_creators"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_social_connections: {
        Row: {
          access_token_enc: string
          account_id: string | null
          connected_at: string
          creator_id: string
          expires_at: string | null
          id: string
          last_error: string | null
          last_sync_at: string | null
          platform: string
          refresh_expires_at: string | null
          refresh_token_enc: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          access_token_enc: string
          account_id?: string | null
          connected_at?: string
          creator_id: string
          expires_at?: string | null
          id?: string
          last_error?: string | null
          last_sync_at?: string | null
          platform: string
          refresh_expires_at?: string | null
          refresh_token_enc?: string | null
          username?: string | null
        }
        Update: {
          access_token_enc?: string
          account_id?: string | null
          connected_at?: string
          creator_id?: string
          expires_at?: string | null
          id?: string
          last_error?: string | null
          last_sync_at?: string | null
          platform?: string
          refresh_expires_at?: string | null
          refresh_token_enc?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_social_connections_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_creators"
            referencedColumns: ["id"]
          },
        ]
      }
      email_custom_templates: {
        Row: {
          body_markdown: string
          created_at: string
          created_by: string | null
          display_name: string
          id: string
          name: string
          sample_data: NonNullable<Json>
          subject: string
          updated_at: string
          variables: string[]
        }
        ComputedFields: never
        Insert: {
          body_markdown?: string
          created_at?: string
          created_by?: string | null
          display_name: string
          id?: string
          name: string
          sample_data?: NonNullable<Json>
          subject: string
          updated_at?: string
          variables?: string[]
        }
        Update: {
          body_markdown?: string
          created_at?: string
          created_by?: string | null
          display_name?: string
          id?: string
          name?: string
          sample_data?: NonNullable<Json>
          subject?: string
          updated_at?: string
          variables?: string[]
        }
        Relationships: []
      }
      email_event_bindings: {
        Row: {
          enabled: boolean
          event_key: string
          template_name: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          event_key: string
          template_name?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          event_key?: string
          template_name?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      example_opportunities: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          location: string | null
          position: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          position?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          position?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          position: number
          published: boolean
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          position?: number
          published?: boolean
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          position?: number
          published?: boolean
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      lead_briefs: {
        Row: {
          additional_info: string | null
          brief_file_name: string | null
          brief_file_path: string | null
          brief_file_size: number | null
          brief_link: string | null
          budget: number | null
          collaboration_types: string[]
          company: string | null
          contact_email: string
          contact_name: string | null
          core_values: string[]
          created_at: string
          currency: string | null
          description: string
          display_order: number
          id: string
          linked_report_id: string | null
          linked_roster_id: string | null
          status: string
          target_audience: string | null
          timeline: string | null
          title: string
          transparency: string | null
        }
        ComputedFields: never
        Insert: {
          additional_info?: string | null
          brief_file_name?: string | null
          brief_file_path?: string | null
          brief_file_size?: number | null
          brief_link?: string | null
          budget?: number | null
          collaboration_types?: string[]
          company?: string | null
          contact_email: string
          contact_name?: string | null
          core_values?: string[]
          created_at?: string
          currency?: string | null
          description?: string
          display_order?: number
          id?: string
          linked_report_id?: string | null
          linked_roster_id?: string | null
          status?: string
          target_audience?: string | null
          timeline?: string | null
          title: string
          transparency?: string | null
        }
        Update: {
          additional_info?: string | null
          brief_file_name?: string | null
          brief_file_path?: string | null
          brief_file_size?: number | null
          brief_link?: string | null
          budget?: number | null
          collaboration_types?: string[]
          company?: string | null
          contact_email?: string
          contact_name?: string | null
          core_values?: string[]
          created_at?: string
          currency?: string | null
          description?: string
          display_order?: number
          id?: string
          linked_report_id?: string | null
          linked_roster_id?: string | null
          status?: string
          target_audience?: string | null
          timeline?: string | null
          title?: string
          transparency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_briefs_linked_report_id_fkey"
            columns: ["linked_report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_briefs_linked_report_id_fkey"
            columns: ["linked_report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_briefs_linked_roster_id_fkey"
            columns: ["linked_roster_id"]
            isOneToOne: false
            referencedRelation: "public_rosters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_briefs_linked_roster_id_fkey"
            columns: ["linked_roster_id"]
            isOneToOne: false
            referencedRelation: "rosters"
            referencedColumns: ["id"]
          },
        ]
      }
      mailing_list_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          marketing_opt_in: boolean
          name: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          marketing_opt_in?: boolean
          name?: string | null
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          marketing_opt_in?: boolean
          name?: string | null
          source?: string
        }
        Relationships: []
      }
      metric_job_items: {
        Row: {
          attempts: number
          created_at: string
          error: string | null
          id: string
          job_id: string
          label: string | null
          post_id: string
          post_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          job_id: string
          label?: string | null
          post_id: string
          post_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          job_id?: string
          label?: string | null
          post_id?: string
          post_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "metric_job_items_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "metric_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metric_job_items_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      metric_jobs: {
        Row: {
          cancel_requested: boolean
          created_at: string
          created_by: string | null
          done: number
          failed: number
          finished_at: string | null
          id: string
          lease_until: string | null
          notify_email: string | null
          report_id: string
          started_at: string
          status: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_requested?: boolean
          created_at?: string
          created_by?: string | null
          done?: number
          failed?: number
          finished_at?: string | null
          id?: string
          lease_until?: string | null
          notify_email?: string | null
          report_id: string
          started_at?: string
          status?: string
          total?: number
          updated_at?: string
        }
        Update: {
          cancel_requested?: boolean
          created_at?: string
          created_by?: string | null
          done?: number
          failed?: number
          finished_at?: string | null
          id?: string
          lease_until?: string | null
          notify_email?: string | null
          report_id?: string
          started_at?: string
          status?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "metric_jobs_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metric_jobs_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          bot_reason: string | null
          country: string | null
          created_at: string
          id: number
          is_bot: boolean
          path: string
          referrer: string | null
          session_id: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bot_reason?: string | null
          country?: string | null
          created_at?: string
          id?: number
          is_bot?: boolean
          path: string
          referrer?: string | null
          session_id: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          bot_reason?: string | null
          country?: string | null
          created_at?: string
          id?: number
          is_bot?: boolean
          path?: string
          referrer?: string | null
          session_id?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      partner_page_shares: {
        Row: {
          created_at: string
          id: string
          partner_page_id: string
          target_email: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          partner_page_id: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          partner_page_id?: string
          target_email?: string | null
          target_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_page_shares_partner_page_id_fkey"
            columns: ["partner_page_id"]
            isOneToOne: false
            referencedRelation: "partner_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_page_versions: {
        Row: {
          created_at: string
          id: string
          page_id: string
          saved_by: string | null
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          page_id: string
          saved_by?: string | null
          snapshot: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          page_id?: string
          saved_by?: string | null
          snapshot?: NonNullable<Json>
        }
        Relationships: []
      }
      partner_pages: {
        Row: {
          access_code: string | null
          access_code_label: string | null
          archived: boolean
          audience_segments: string[]
          avg_engagement: number | null
          avg_reach: number | null
          campaign_id: string | null
          created_at: string
          dashboard_placement: string
          dashboard_visible: boolean
          dos_donts: string[]
          eoi_opportunities: string[]
          flagged_streaming_mismatch: boolean
          flagged_streaming_reason: string | null
          header_image_url: string | null
          headline: string
          hide_from_admin_planner: boolean
          host_bio: string | null
          id: string
          intro: string | null
          linked_user_id: string | null
          links: NonNullable<Json>
          monthly_streams: number | null
          partnership_pitch: string | null
          profile_image_url: string | null
          published: boolean
          section: string
          slug: string
          specific_dashboards_enabled: boolean
          subtitle: string | null
          total_followers: number | null
          total_streams: number | null
          type: string
          updated_at: string
          vibe_tags: string[]
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          access_code_label?: string | null
          archived?: boolean
          audience_segments?: string[]
          avg_engagement?: number | null
          avg_reach?: number | null
          campaign_id?: string | null
          created_at?: string
          dashboard_placement?: string
          dashboard_visible?: boolean
          dos_donts?: string[]
          eoi_opportunities?: string[]
          flagged_streaming_mismatch?: boolean
          flagged_streaming_reason?: string | null
          header_image_url?: string | null
          headline: string
          hide_from_admin_planner?: boolean
          host_bio?: string | null
          id?: string
          intro?: string | null
          linked_user_id?: string | null
          links?: NonNullable<Json>
          monthly_streams?: number | null
          partnership_pitch?: string | null
          profile_image_url?: string | null
          published?: boolean
          section?: string
          slug: string
          specific_dashboards_enabled?: boolean
          subtitle?: string | null
          total_followers?: number | null
          total_streams?: number | null
          type?: string
          updated_at?: string
          vibe_tags?: string[]
        }
        Update: {
          access_code?: string | null
          access_code_label?: string | null
          archived?: boolean
          audience_segments?: string[]
          avg_engagement?: number | null
          avg_reach?: number | null
          campaign_id?: string | null
          created_at?: string
          dashboard_placement?: string
          dashboard_visible?: boolean
          dos_donts?: string[]
          eoi_opportunities?: string[]
          flagged_streaming_mismatch?: boolean
          flagged_streaming_reason?: string | null
          header_image_url?: string | null
          headline?: string
          hide_from_admin_planner?: boolean
          host_bio?: string | null
          id?: string
          intro?: string | null
          linked_user_id?: string | null
          links?: NonNullable<Json>
          monthly_streams?: number | null
          partnership_pitch?: string | null
          profile_image_url?: string | null
          published?: boolean
          section?: string
          slug?: string
          specific_dashboards_enabled?: boolean
          subtitle?: string | null
          total_followers?: number | null
          total_streams?: number | null
          type?: string
          updated_at?: string
          vibe_tags?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "partner_pages_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_pages_linked_user_id_fkey"
            columns: ["linked_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_pages_linked_user_id_fkey"
            columns: ["linked_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      planner_archives: {
        Row: {
          created_at: string
          id: string
          item_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_key?: string
          user_id?: string
        }
        Relationships: []
      }
      post_ad_code_requests: {
        Row: {
          code: string | null
          created_at: string
          created_by: string | null
          creator_id: string | null
          email: string | null
          expires_on: string | null
          id: string
          message: string | null
          note: string | null
          permission_confirmed: boolean
          platform: string
          post_id: string
          report_id: string
          reviewed_at: string | null
          screenshot_paths: string[]
          sent_at: string | null
          status: string
          submitted_at: string | null
          token: string
          updated_at: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          creator_id?: string | null
          email?: string | null
          expires_on?: string | null
          id?: string
          message?: string | null
          note?: string | null
          permission_confirmed?: boolean
          platform: string
          post_id: string
          report_id: string
          reviewed_at?: string | null
          screenshot_paths?: string[]
          sent_at?: string | null
          status?: string
          submitted_at?: string | null
          token: string
          updated_at?: string
          viewed_at?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string
          created_by?: string | null
          creator_id?: string | null
          email?: string | null
          expires_on?: string | null
          id?: string
          message?: string | null
          note?: string | null
          permission_confirmed?: boolean
          platform?: string
          post_id?: string
          report_id?: string
          reviewed_at?: string | null
          screenshot_paths?: string[]
          sent_at?: string | null
          status?: string
          submitted_at?: string | null
          token?: string
          updated_at?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_ad_code_requests_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_creators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_ad_code_requests_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_ad_code_requests_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_ad_code_requests_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      post_stats_requests: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          created_by: string | null
          creator_id: string | null
          email: string | null
          id: string
          message: string | null
          post_id: string
          report_id: string
          requested_fields: string[]
          screenshot_paths: string[]
          sent_at: string | null
          status: string
          submitted_at: string | null
          token: string
          updated_at: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          creator_id?: string | null
          email?: string | null
          id?: string
          message?: string | null
          post_id: string
          report_id: string
          requested_fields?: string[]
          screenshot_paths?: string[]
          sent_at?: string | null
          status?: string
          submitted_at?: string | null
          token: string
          updated_at?: string
          viewed_at?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          creator_id?: string | null
          email?: string | null
          id?: string
          message?: string | null
          post_id?: string
          report_id?: string
          requested_fields?: string[]
          screenshot_paths?: string[]
          sent_at?: string | null
          status?: string
          submitted_at?: string | null
          token?: string
          updated_at?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_stats_requests_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_creators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_stats_requests_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "campaign_report_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_stats_requests_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_stats_requests_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"] | null
          artist_name: string | null
          avatar_url: string | null
          avg_engagement: number | null
          avg_reach: number | null
          bio: string | null
          can_spotlight: boolean
          created_at: string
          display_name: string | null
          email: string | null
          flagged_streaming_mismatch: boolean
          flagged_streaming_reason: string | null
          hidden: boolean
          id: string
          is_featured: boolean
          location: string | null
          managed: boolean
          marketing_opt_in: boolean
          media: NonNullable<Json>
          monthly_streams: number | null
          notify_direct_messages: boolean
          notify_new_matches: boolean
          notify_newsletter: boolean
          slug: string | null
          socials: NonNullable<Json>
          subscription_tier: string
          top_audience_location: string | null
          total_followers: number | null
          total_streams: number | null
          updated_at: string
          usage_blocked: boolean
          values: string[]
          vibe_archetype_key: string | null
          vibe_archetype_kind: string | null
          vibe_tags: string[]
        }
        ComputedFields: never
        Insert: {
          account_type?: Database["public"]["Enums"]["account_type"] | null
          artist_name?: string | null
          avatar_url?: string | null
          avg_engagement?: number | null
          avg_reach?: number | null
          bio?: string | null
          can_spotlight?: boolean
          created_at?: string
          display_name?: string | null
          email?: string | null
          flagged_streaming_mismatch?: boolean
          flagged_streaming_reason?: string | null
          hidden?: boolean
          id: string
          is_featured?: boolean
          location?: string | null
          managed?: boolean
          marketing_opt_in?: boolean
          media?: NonNullable<Json>
          monthly_streams?: number | null
          notify_direct_messages?: boolean
          notify_new_matches?: boolean
          notify_newsletter?: boolean
          slug?: string | null
          socials?: NonNullable<Json>
          subscription_tier?: string
          top_audience_location?: string | null
          total_followers?: number | null
          total_streams?: number | null
          updated_at?: string
          usage_blocked?: boolean
          values?: string[]
          vibe_archetype_key?: string | null
          vibe_archetype_kind?: string | null
          vibe_tags?: string[]
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"] | null
          artist_name?: string | null
          avatar_url?: string | null
          avg_engagement?: number | null
          avg_reach?: number | null
          bio?: string | null
          can_spotlight?: boolean
          created_at?: string
          display_name?: string | null
          email?: string | null
          flagged_streaming_mismatch?: boolean
          flagged_streaming_reason?: string | null
          hidden?: boolean
          id?: string
          is_featured?: boolean
          location?: string | null
          managed?: boolean
          marketing_opt_in?: boolean
          media?: NonNullable<Json>
          monthly_streams?: number | null
          notify_direct_messages?: boolean
          notify_new_matches?: boolean
          notify_newsletter?: boolean
          slug?: string | null
          socials?: NonNullable<Json>
          subscription_tier?: string
          top_audience_location?: string | null
          total_followers?: number | null
          total_streams?: number | null
          updated_at?: string
          usage_blocked?: boolean
          values?: string[]
          vibe_archetype_key?: string | null
          vibe_archetype_kind?: string | null
          vibe_tags?: string[]
        }
        Relationships: []
      }
      racket_desk_profiles: {
        Row: {
          created_at: string
          handle: string
          id: string
          platform: string
          regions: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handle: string
          id?: string
          platform: string
          regions?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          handle?: string
          id?: string
          platform?: string
          regions?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      report_draft_comments: {
        Row: {
          author_name: string | null
          body: string
          created_at: string
          draft_id: string
          id: string
          resolved: boolean
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          body: string
          created_at?: string
          draft_id: string
          id?: string
          resolved?: boolean
        }
        Update: {
          author_name?: string | null
          body?: string
          created_at?: string
          draft_id?: string
          id?: string
          resolved?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "report_draft_comments_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "report_draft_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      report_draft_posts: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by_name: string | null
          archived: boolean
          calendar_event_key: string | null
          caption: string
          content_label: string
          created_at: string
          hide_banner: boolean
          id: string
          in_production: boolean
          link_url: string | null
          media_path: string | null
          media_type: string
          media_url: string | null
          notes: string
          platform: string | null
          platforms: string[]
          position: number
          published: boolean
          report_id: string
          suggested_live_date: string | null
          thumbnail_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by_name?: string | null
          archived?: boolean
          calendar_event_key?: string | null
          caption?: string
          content_label?: string
          created_at?: string
          hide_banner?: boolean
          id?: string
          in_production?: boolean
          link_url?: string | null
          media_path?: string | null
          media_type?: string
          media_url?: string | null
          notes?: string
          platform?: string | null
          platforms?: string[]
          position?: number
          published?: boolean
          report_id: string
          suggested_live_date?: string | null
          thumbnail_path?: string | null
          updated_at?: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by_name?: string | null
          archived?: boolean
          calendar_event_key?: string | null
          caption?: string
          content_label?: string
          created_at?: string
          hide_banner?: boolean
          id?: string
          in_production?: boolean
          link_url?: string | null
          media_path?: string | null
          media_type?: string
          media_url?: string | null
          notes?: string
          platform?: string | null
          platforms?: string[]
          position?: number
          published?: boolean
          report_id?: string
          suggested_live_date?: string | null
          thumbnail_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_draft_posts_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "campaign_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_draft_posts_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "public_campaign_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      roster_access_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          roster_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          roster_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          roster_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roster_access_leads_roster_id_fkey"
            columns: ["roster_id"]
            isOneToOne: false
            referencedRelation: "public_rosters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_access_leads_roster_id_fkey"
            columns: ["roster_id"]
            isOneToOne: false
            referencedRelation: "rosters"
            referencedColumns: ["id"]
          },
        ]
      }
      roster_items: {
        Row: {
          apple_music_followers: number | null
          apple_music_url: string | null
          avatar_url: string | null
          bio_page_url: string | null
          budget: number | null
          categories: string[]
          category: string | null
          co_posts: NonNullable<Json>
          content_review_label: string | null
          content_review_url: string | null
          created_at: string
          custom_followers: number | null
          custom_label: string | null
          custom_url: string | null
          example_video_url: string | null
          extra_posting_dates: string[]
          facebook_followers: number | null
          facebook_url: string | null
          flagged_streaming_mismatch: boolean
          flagged_streaming_reason: string | null
          hidden: boolean
          id: string
          instagram_followers: number | null
          instagram_url: string | null
          kind: string
          location: string | null
          metrics_month: string | null
          name: string
          position: number
          posting_date: string | null
          profile_id: string | null
          roster_id: string
          show_rate: boolean
          spotify_monthly_listens: number | null
          spotify_url: string | null
          status: string
          tiktok_followers: number | null
          tiktok_url: string | null
          twitch_followers: number | null
          twitch_url: string | null
          updated_at: string
          vibe: string | null
          x_followers: number | null
          x_url: string | null
          youtube_subscribers: number | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          apple_music_followers?: number | null
          apple_music_url?: string | null
          avatar_url?: string | null
          bio_page_url?: string | null
          budget?: number | null
          categories?: string[]
          category?: string | null
          co_posts?: NonNullable<Json>
          content_review_label?: string | null
          content_review_url?: string | null
          created_at?: string
          custom_followers?: number | null
          custom_label?: string | null
          custom_url?: string | null
          example_video_url?: string | null
          extra_posting_dates?: string[]
          facebook_followers?: number | null
          facebook_url?: string | null
          flagged_streaming_mismatch?: boolean
          flagged_streaming_reason?: string | null
          hidden?: boolean
          id?: string
          instagram_followers?: number | null
          instagram_url?: string | null
          kind: string
          location?: string | null
          metrics_month?: string | null
          name: string
          position?: number
          posting_date?: string | null
          profile_id?: string | null
          roster_id: string
          show_rate?: boolean
          spotify_monthly_listens?: number | null
          spotify_url?: string | null
          status?: string
          tiktok_followers?: number | null
          tiktok_url?: string | null
          twitch_followers?: number | null
          twitch_url?: string | null
          updated_at?: string
          vibe?: string | null
          x_followers?: number | null
          x_url?: string | null
          youtube_subscribers?: number | null
          youtube_url?: string | null
        }
        Update: {
          apple_music_followers?: number | null
          apple_music_url?: string | null
          avatar_url?: string | null
          bio_page_url?: string | null
          budget?: number | null
          categories?: string[]
          category?: string | null
          co_posts?: NonNullable<Json>
          content_review_label?: string | null
          content_review_url?: string | null
          created_at?: string
          custom_followers?: number | null
          custom_label?: string | null
          custom_url?: string | null
          example_video_url?: string | null
          extra_posting_dates?: string[]
          facebook_followers?: number | null
          facebook_url?: string | null
          flagged_streaming_mismatch?: boolean
          flagged_streaming_reason?: string | null
          hidden?: boolean
          id?: string
          instagram_followers?: number | null
          instagram_url?: string | null
          kind?: string
          location?: string | null
          metrics_month?: string | null
          name?: string
          position?: number
          posting_date?: string | null
          profile_id?: string | null
          roster_id?: string
          show_rate?: boolean
          spotify_monthly_listens?: number | null
          spotify_url?: string | null
          status?: string
          tiktok_followers?: number | null
          tiktok_url?: string | null
          twitch_followers?: number | null
          twitch_url?: string | null
          updated_at?: string
          vibe?: string | null
          x_followers?: number | null
          x_url?: string | null
          youtube_subscribers?: number | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roster_items_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "community_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_items_roster_id_fkey"
            columns: ["roster_id"]
            isOneToOne: false
            referencedRelation: "public_rosters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_items_roster_id_fkey"
            columns: ["roster_id"]
            isOneToOne: false
            referencedRelation: "rosters"
            referencedColumns: ["id"]
          },
        ]
      }
      roster_members: {
        Row: {
          created_at: string
          id: string
          member_id: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          owner_id?: string
        }
        Relationships: []
      }
      roster_shares: {
        Row: {
          created_at: string
          id: string
          roster_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          roster_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          roster_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roster_shares_roster_id_fkey"
            columns: ["roster_id"]
            isOneToOne: false
            referencedRelation: "public_rosters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_shares_roster_id_fkey"
            columns: ["roster_id"]
            isOneToOne: false
            referencedRelation: "rosters"
            referencedColumns: ["id"]
          },
        ]
      }
      rosters: {
        Row: {
          access_code: string | null
          access_code_label: string | null
          allow_multi_category: boolean
          archived: boolean
          brand_email: string | null
          brief_id: string | null
          calendar_events: NonNullable<Json>
          campaign_id: string | null
          categories: string[]
          client_email: string | null
          created_at: string
          custom_links: NonNullable<Json>
          description: string | null
          est_engagement_pct: number | null
          header_image_url: string | null
          hide_metric_engagement: boolean
          hide_metric_fans: boolean
          hide_metric_reach: boolean
          hide_metric_socials: boolean
          hide_prospect_tags: boolean
          hide_statuses: boolean
          id: string
          owner_id: string
          profile_image_url: string | null
          published: boolean
          published_at: string | null
          show_calendar: boolean
          show_metric_creators: boolean
          slug: string | null
          statuses: string[]
          thumb_frame: Json | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          access_code_label?: string | null
          allow_multi_category?: boolean
          archived?: boolean
          brand_email?: string | null
          brief_id?: string | null
          calendar_events?: NonNullable<Json>
          campaign_id?: string | null
          categories?: string[]
          client_email?: string | null
          created_at?: string
          custom_links?: NonNullable<Json>
          description?: string | null
          est_engagement_pct?: number | null
          header_image_url?: string | null
          hide_metric_engagement?: boolean
          hide_metric_fans?: boolean
          hide_metric_reach?: boolean
          hide_metric_socials?: boolean
          hide_prospect_tags?: boolean
          hide_statuses?: boolean
          id?: string
          owner_id: string
          profile_image_url?: string | null
          published?: boolean
          published_at?: string | null
          show_calendar?: boolean
          show_metric_creators?: boolean
          slug?: string | null
          statuses?: string[]
          thumb_frame?: Json | null
          title: string
          updated_at?: string
        }
        Update: {
          access_code?: string | null
          access_code_label?: string | null
          allow_multi_category?: boolean
          archived?: boolean
          brand_email?: string | null
          brief_id?: string | null
          calendar_events?: NonNullable<Json>
          campaign_id?: string | null
          categories?: string[]
          client_email?: string | null
          created_at?: string
          custom_links?: NonNullable<Json>
          description?: string | null
          est_engagement_pct?: number | null
          header_image_url?: string | null
          hide_metric_engagement?: boolean
          hide_metric_fans?: boolean
          hide_metric_reach?: boolean
          hide_metric_socials?: boolean
          hide_prospect_tags?: boolean
          hide_statuses?: boolean
          id?: string
          owner_id?: string
          profile_image_url?: string | null
          published?: boolean
          published_at?: string | null
          show_calendar?: boolean
          show_metric_creators?: boolean
          slug?: string | null
          statuses?: string[]
          thumb_frame?: Json | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rosters_brief_id_fkey"
            columns: ["brief_id"]
            isOneToOne: false
            referencedRelation: "campaign_briefs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rosters_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_trends: {
        Row: {
          created_at: string
          id: string
          trend_id: string
          trend_title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          trend_id: string
          trend_title?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          trend_id?: string
          trend_title?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduled_email_cron_token: {
        Row: {
          created_at: string
          id: boolean
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: boolean
          token?: string
        }
        Update: {
          created_at?: string
          id?: boolean
          token?: string
        }
        Relationships: []
      }
      scheduled_email_sends: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          processed_at: string | null
          recipients: string[]
          result: Json | null
          send_at: string
          status: string
          template_data: NonNullable<Json>
          template_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          processed_at?: string | null
          recipients: string[]
          result?: Json | null
          send_at: string
          status?: string
          template_data?: NonNullable<Json>
          template_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          processed_at?: string | null
          recipients?: string[]
          result?: Json | null
          send_at?: string
          status?: string
          template_data?: NonNullable<Json>
          template_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_listening_scan_shares: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          scan_id: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          scan_id: string
          target_user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          scan_id?: string
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_listening_scan_shares_scan_id_fkey"
            columns: ["scan_id"]
            isOneToOne: false
            referencedRelation: "social_listening_scans"
            referencedColumns: ["id"]
          },
        ]
      }
      social_listening_scans: {
        Row: {
          analysis: NonNullable<Json>
          artist_name: string
          created_at: string
          created_by: string | null
          dashboard_visible: boolean
          handle: string
          id: string
          notes: string | null
          platform: string
          posts: NonNullable<Json>
          report_title: string | null
          saved: boolean
          thumb_frame: Json | null
          thumbnail_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analysis?: NonNullable<Json>
          artist_name: string
          created_at?: string
          created_by?: string | null
          dashboard_visible?: boolean
          handle: string
          id?: string
          notes?: string | null
          platform?: string
          posts?: NonNullable<Json>
          report_title?: string | null
          saved?: boolean
          thumb_frame?: Json | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          analysis?: NonNullable<Json>
          artist_name?: string
          created_at?: string
          created_by?: string | null
          dashboard_visible?: boolean
          handle?: string
          id?: string
          notes?: string | null
          platform?: string
          posts?: NonNullable<Json>
          report_title?: string | null
          saved?: boolean
          thumb_frame?: Json | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sound_board_items: {
        Row: {
          copy: string
          created_at: string
          gradient: string | null
          id: string
          position: number
          published: boolean
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          copy?: string
          created_at?: string
          gradient?: string | null
          id?: string
          position?: number
          published?: boolean
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          copy?: string
          created_at?: string
          gradient?: string | null
          id?: string
          position?: number
          published?: boolean
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      spotlight_access_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          partner_page_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          partner_page_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          partner_page_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spotlight_access_leads_partner_page_id_fkey"
            columns: ["partner_page_id"]
            isOneToOne: false
            referencedRelation: "partner_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      spotlight_interests: {
        Row: {
          created_at: string
          guest_email: string | null
          guest_name: string | null
          handled: boolean
          id: string
          note: string | null
          partner_page_id: string
          selected_parts: string[]
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guest_email?: string | null
          guest_name?: string | null
          handled?: boolean
          id?: string
          note?: string | null
          partner_page_id: string
          selected_parts?: string[]
          user_id?: string | null
        }
        Update: {
          created_at?: string
          guest_email?: string | null
          guest_name?: string | null
          handled?: boolean
          id?: string
          note?: string | null
          partner_page_id?: string
          selected_parts?: string[]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "spotlight_interests_partner_page_id_fkey"
            columns: ["partner_page_id"]
            isOneToOne: false
            referencedRelation: "partner_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      spotlight_view_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          id: string
          owner_id: string | null
          partner_page_id: string
          requester_id: string
          requester_seen: boolean
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          id?: string
          owner_id?: string | null
          partner_page_id: string
          requester_id: string
          requester_seen?: boolean
          status?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          id?: string
          owner_id?: string | null
          partner_page_id?: string
          requester_id?: string
          requester_seen?: boolean
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "spotlight_view_requests_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spotlight_view_requests_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spotlight_view_requests_partner_page_id_fkey"
            columns: ["partner_page_id"]
            isOneToOne: false
            referencedRelation: "partner_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spotlight_view_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spotlight_view_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      talent_intake_requests: {
        Row: {
          ai_draft_count: number
          answers: NonNullable<Json>
          artist_name: string | null
          created_at: string
          created_by: string | null
          id: string
          mode: string
          note: string | null
          partner_page_id: string | null
          status: string
          submitted_at: string | null
          token: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_draft_count?: number
          answers?: NonNullable<Json>
          artist_name?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          mode?: string
          note?: string | null
          partner_page_id?: string | null
          status?: string
          submitted_at?: string | null
          token?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ai_draft_count?: number
          answers?: NonNullable<Json>
          artist_name?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          mode?: string
          note?: string | null
          partner_page_id?: string | null
          status?: string
          submitted_at?: string | null
          token?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "talent_intake_requests_partner_page_id_fkey"
            columns: ["partner_page_id"]
            isOneToOne: false
            referencedRelation: "partner_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "talent_intake_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "talent_intake_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_events: {
        Row: {
          action: string
          bonus: number
          count: number
          period: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          bonus?: number
          count?: number
          period: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action?: string
          bonus?: number
          count?: number
          period?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      usage_limits: {
        Row: {
          action: string
          label: string
          monthly_limit: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          label: string
          monthly_limit: number
          updated_at?: string
        }
        Update: {
          action?: string
          label?: string
          monthly_limit?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      vibe_check_config: {
        Row: {
          config: NonNullable<Json>
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      vibe_check_responses: {
        Row: {
          answers: NonNullable<Json>
          artist_score: number
          brand_score: number
          created_at: string
          id: string
          result: Database["public"]["Enums"]["account_type"] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          artist_score?: number
          brand_score?: number
          created_at?: string
          id?: string
          result?: Database["public"]["Enums"]["account_type"] | null
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          artist_score?: number
          brand_score?: number
          created_at?: string
          id?: string
          result?: Database["public"]["Enums"]["account_type"] | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      lead_briefs_shared: {
        Row: {
          budget: number | null
          company: string | null
          contact_name: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          display_order: number | null
          id: string | null
          status: string | null
          target_audience: string | null
          timeline: string | null
          title: string | null
          transparency: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          company?: string | null
          contact_name?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_order?: number | null
          id?: string | null
          status?: string | null
          target_audience?: string | null
          timeline?: string | null
          title?: string | null
          transparency?: string | null
        }
        Update: {
          budget?: number | null
          company?: string | null
          contact_name?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_order?: number | null
          id?: string | null
          status?: string | null
          target_audience?: string | null
          timeline?: string | null
          title?: string | null
          transparency?: string | null
        }
        Relationships: []
      }
      public_campaign_reports: {
        Row: {
          calendar_events: Json | null
          categories: string[] | null
          created_at: string | null
          custom_links: Json | null
          description: string | null
          header_image_url: string | null
          hide_categories: boolean | null
          hide_creator_count: boolean | null
          id: string | null
          profile_image_url: string | null
          published: boolean | null
          published_at: string | null
          show_calendar: boolean | null
          slug: string | null
          template: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          calendar_events?: Json | null
          categories?: string[] | null
          created_at?: string | null
          custom_links?: Json | null
          description?: string | null
          header_image_url?: string | null
          hide_categories?: boolean | null
          hide_creator_count?: boolean | null
          id?: string | null
          profile_image_url?: string | null
          published?: boolean | null
          published_at?: string | null
          show_calendar?: boolean | null
          slug?: string | null
          template?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          calendar_events?: Json | null
          categories?: string[] | null
          created_at?: string | null
          custom_links?: Json | null
          description?: string | null
          header_image_url?: string | null
          hide_categories?: boolean | null
          hide_creator_count?: boolean | null
          id?: string | null
          profile_image_url?: string | null
          published?: boolean | null
          published_at?: string | null
          show_calendar?: boolean | null
          slug?: string | null
          template?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"] | null
          artist_name: string | null
          avatar_url: string | null
          avg_engagement: number | null
          avg_reach: number | null
          bio: string | null
          created_at: string | null
          display_name: string | null
          id: string | null
          is_featured: boolean | null
          location: string | null
          media: Json | null
          monthly_streams: number | null
          slug: string | null
          socials: Json | null
          top_audience_location: string | null
          total_followers: number | null
          total_streams: number | null
          values: string[] | null
          vibe_archetype_key: string | null
          vibe_archetype_kind: string | null
          vibe_tags: string[] | null
        }
        ComputedFields: never
        Insert: {
          account_type?: Database["public"]["Enums"]["account_type"] | null
          artist_name?: string | null
          avatar_url?: string | null
          avg_engagement?: number | null
          avg_reach?: number | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          is_featured?: boolean | null
          location?: string | null
          media?: Json | null
          monthly_streams?: number | null
          slug?: string | null
          socials?: Json | null
          top_audience_location?: string | null
          total_followers?: number | null
          total_streams?: number | null
          values?: string[] | null
          vibe_archetype_key?: string | null
          vibe_archetype_kind?: string | null
          vibe_tags?: string[] | null
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"] | null
          artist_name?: string | null
          avatar_url?: string | null
          avg_engagement?: number | null
          avg_reach?: number | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          is_featured?: boolean | null
          location?: string | null
          media?: Json | null
          monthly_streams?: number | null
          slug?: string | null
          socials?: Json | null
          top_audience_location?: string | null
          total_followers?: number | null
          total_streams?: number | null
          values?: string[] | null
          vibe_archetype_key?: string | null
          vibe_archetype_kind?: string | null
          vibe_tags?: string[] | null
        }
        Relationships: []
      }
      public_rosters: {
        Row: {
          categories: string[] | null
          created_at: string | null
          custom_links: Json | null
          description: string | null
          est_engagement_pct: number | null
          header_image_url: string | null
          hide_metric_engagement: boolean | null
          hide_metric_fans: boolean | null
          hide_metric_reach: boolean | null
          hide_metric_socials: boolean | null
          hide_prospect_tags: boolean | null
          hide_statuses: boolean | null
          id: string | null
          owner_id: string | null
          profile_image_url: string | null
          published: boolean | null
          published_at: string | null
          show_metric_creators: boolean | null
          slug: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          categories?: string[] | null
          created_at?: string | null
          custom_links?: Json | null
          description?: string | null
          est_engagement_pct?: number | null
          header_image_url?: string | null
          hide_metric_engagement?: boolean | null
          hide_metric_fans?: boolean | null
          hide_metric_reach?: boolean | null
          hide_metric_socials?: boolean | null
          hide_prospect_tags?: boolean | null
          hide_statuses?: boolean | null
          id?: string | null
          owner_id?: string | null
          profile_image_url?: string | null
          published?: boolean | null
          published_at?: string | null
          show_metric_creators?: boolean | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          categories?: string[] | null
          created_at?: string | null
          custom_links?: Json | null
          description?: string | null
          est_engagement_pct?: number | null
          header_image_url?: string | null
          hide_metric_engagement?: boolean | null
          hide_metric_fans?: boolean | null
          hide_metric_reach?: boolean | null
          hide_metric_socials?: boolean | null
          hide_prospect_tags?: boolean | null
          hide_statuses?: boolean | null
          id?: string | null
          owner_id?: string | null
          profile_image_url?: string | null
          published?: boolean | null
          published_at?: string | null
          show_metric_creators?: boolean | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_campaign_brief_emails: {
        Args: Record<PropertyKey, never>
        Returns: {
          contact_email: string
          id: string
        }[]
      }
      auth_verified_email: { Args: Record<PropertyKey, never>; Returns: string }
      calendar_idea_submissions_enabled: {
        Args: { _slug: string }
        Returns: boolean
      }
      get_assigned_campaign_reports: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          description: string
          header_image_url: string
          id: string
          owner_id: string
          profile_image_url: string
          published: boolean
          published_at: string
          slug: string
          thumb_frame: Json
          title: string
          updated_at: string
        }[]
      }
      get_assigned_rosters: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          description: string
          header_image_url: string
          id: string
          owner_id: string
          profile_image_url: string
          published: boolean
          published_at: string
          slug: string
          thumb_frame: Json
          title: string
          updated_at: string
        }[]
      }
      get_calendar_idea_submissions: {
        Args: { _slug: string }
        Returns: {
          author_name: string
          body: string
          category: string
          created_at: string
          id: string
          target_date: string
          target_month: string
        }[]
      }
      get_calendar_idea_submissions_with_channels: {
        Args: { _slug: string }
        Returns: {
          author_name: string
          body: string
          category: string
          channels: string[]
          created_at: string
          id: string
          target_date: string
          target_month: string
        }[]
      }
      get_campaign_brief_contact_email: {
        Args: { _brief_id: string }
        Returns: string
      }
      get_campaign_listening_disclaimer: {
        Args: { _slug: string }
        Returns: string
      }
      get_campaign_report_assignment: {
        Args: { _report_id: string }
        Returns: {
          brand_email: string
          client_email: string
        }[]
      }
      get_campaign_report_listening: {
        Args: { _slug: string }
        Returns: {
          analysis: Json
          artist_name: string
          created_at: string
          handle: string
          id: string
          platform: string
          report_title: string
        }[]
      }
      get_profile_spotlights: {
        Args: { _profile_id: string }
        Returns: {
          access: string
          header_image_url: string
          headline: string
          id: string
          slug: string
          subtitle: string
        }[]
      }
      get_public_roster: { Args: { p_slug: string }; Returns: Json }
      get_report_review_drafts: { Args: { _slug: string }; Returns: Json }
      get_roster_assignment: {
        Args: { _roster_id: string }
        Returns: {
          brand_email: string
          client_email: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_assigned_to_campaign_report: {
        Args: { _report_id: string }
        Returns: boolean
      }
      is_assigned_to_roster: { Args: { _roster_id: string }; Returns: boolean }
      is_campaign_brief_owner: {
        Args: { _brief_id: string; _user_id: string }
        Returns: boolean
      }
      request_spotlight_view: { Args: { _page_id: string }; Returns: string }
      set_calendar_idea_accepted: {
        Args: {
          _accepted: boolean
          _date?: string
          _idea_id: string
          _report_id: string
        }
        Returns: Json
      }
    }
    Enums: {
      account_type: "artist" | "brand" | "fan" | "creative" | "crew"
      app_role: "admin" | "moderator" | "user"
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
      account_type: ["artist", "brand", "fan", "creative", "crew"],
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
