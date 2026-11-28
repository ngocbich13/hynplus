export type UserRole = "member" | "admin";

export type PostType = "document" | "course" | "knowledge";

export type PostStatus = "draft" | "published" | "hidden";

export type FeedbackKind =
  | "suggestion"
  | "broken_link"
  | "request"
  | "copyright";

export type FeedbackStatus = "new" | "read" | "resolved";

export type Profile = {
  id: string;
  display_name: string | null;
  role: UserRole;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sort_order: number;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  type: PostType;
  status: PostStatus;
  category_id: string | null;
  author_name: string | null;
  cover_url: string | null;
  excerpt: string | null;
  content: string | null;
  view_count: number;
  search_text?: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export type PostFile = {
  id: string;
  post_id: string;
  label: string;
  url: string;
  sort_order: number;
  download_count: number;
};

export type Tag = {
  id: string;
  name: string;
  slug: string;
};

export type PostTag = {
  post_id: string;
  tag_id: string;
};

export type Feedback = {
  id: string;
  kind: FeedbackKind;
  message: string;
  email: string | null;
  status: FeedbackStatus;
  created_at: string;
};

export type FeedbackRateLimit = {
  id: string;
  ip_hash: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          display_name?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          display_name?: string | null;
          role?: UserRole;
        };
        Relationships: [];
      };
      categories: {
        Row: Category;
        Insert: {
          id?: string;
          name: string;
          slug: string;
          parent_id?: string | null;
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          parent_id?: string | null;
          sort_order?: number;
        };
        Relationships: [];
      };
      posts: {
        Row: Post;
        Insert: {
          id?: string;
          title: string;
          slug: string;
          type: PostType;
          status?: PostStatus;
          category_id?: string | null;
          author_name?: string | null;
          cover_url?: string | null;
          excerpt?: string | null;
          content?: string | null;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
          published_at?: string | null;
        };
        Update: {
          title?: string;
          slug?: string;
          type?: PostType;
          status?: PostStatus;
          category_id?: string | null;
          author_name?: string | null;
          cover_url?: string | null;
          excerpt?: string | null;
          content?: string | null;
          view_count?: number;
          updated_at?: string;
          published_at?: string | null;
        };
        Relationships: [];
      };
      post_files: {
        Row: PostFile;
        Insert: {
          id?: string;
          post_id: string;
          label: string;
          url: string;
          sort_order?: number;
          download_count?: number;
        };
        Update: {
          post_id?: string;
          label?: string;
          url?: string;
          sort_order?: number;
          download_count?: number;
        };
        Relationships: [];
      };
      tags: {
        Row: Tag;
        Insert: {
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      post_tags: {
        Row: PostTag;
        Insert: {
          post_id: string;
          tag_id: string;
        };
        Update: {
          post_id?: string;
          tag_id?: string;
        };
        Relationships: [];
      };
      feedback: {
        Row: Feedback;
        Insert: {
          id?: string;
          kind: FeedbackKind;
          message: string;
          email?: string | null;
          status?: FeedbackStatus;
          created_at?: string;
        };
        Update: {
          kind?: FeedbackKind;
          message?: string;
          email?: string | null;
          status?: FeedbackStatus;
        };
        Relationships: [];
      };
      feedback_rate_limits: {
        Row: FeedbackRateLimit;
        Insert: {
          id?: string;
          ip_hash: string;
          created_at?: string;
        };
        Update: {
          ip_hash?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      increment_post_view: {
        Args: { target_post_id: string };
        Returns: undefined;
      };
      increment_file_download: {
        Args: { target_file_id: string };
        Returns: undefined;
      };
      check_feedback_rate_limit: {
        Args: { target_ip_hash: string };
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      post_type: PostType;
      post_status: PostStatus;
      feedback_kind: FeedbackKind;
      feedback_status: FeedbackStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
