--
-- PostgreSQL database dump
--

\restrict d7ft6NlFYbXfKhh3LSFyHDXJuSPRUarkDaEFHrvaQl4LkqwRyysJFFLAtogQ10C

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_logs (
    id integer NOT NULL,
    user_id integer NOT NULL,
    action_type text NOT NULL,
    entity_type text NOT NULL,
    entity_id text NOT NULL,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: activity_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.activity_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: activity_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.activity_logs_id_seq OWNED BY public.activity_logs.id;


--
-- Name: badge_definitions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.badge_definitions (
    slug character varying(64) NOT NULL,
    category character varying(32) NOT NULL,
    group_key character varying(64) NOT NULL,
    tier smallint DEFAULT 1 NOT NULL,
    name character varying(80) NOT NULL,
    description text NOT NULL,
    icon_name character varying(48),
    threshold integer DEFAULT 1 NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    metric_key character varying(64),
    automatic boolean DEFAULT true NOT NULL,
    is_active boolean DEFAULT false NOT NULL
);


--
-- Name: collection_comment_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.collection_comment_reports (
    id integer NOT NULL,
    comment_id integer NOT NULL,
    user_id integer NOT NULL,
    reason text NOT NULL,
    details text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: collection_comment_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.collection_comment_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: collection_comment_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.collection_comment_reports_id_seq OWNED BY public.collection_comment_reports.id;


--
-- Name: collection_comments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.collection_comments (
    id integer NOT NULL,
    collection_id integer NOT NULL,
    user_id integer NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: collection_comments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.collection_comments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: collection_comments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.collection_comments_id_seq OWNED BY public.collection_comments.id;


--
-- Name: collection_games; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.collection_games (
    id integer NOT NULL,
    collection_id integer NOT NULL,
    igdb_game_id integer NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    added_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: collection_games_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.collection_games_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: collection_games_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.collection_games_id_seq OWNED BY public.collection_games.id;


--
-- Name: collection_likes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.collection_likes (
    id integer NOT NULL,
    collection_id integer NOT NULL,
    user_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: collection_likes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.collection_likes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: collection_likes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.collection_likes_id_seq OWNED BY public.collection_likes.id;


--
-- Name: collection_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.collection_reports (
    id integer NOT NULL,
    collection_id integer NOT NULL,
    user_id integer NOT NULL,
    reason text NOT NULL,
    details text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: collection_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.collection_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: collection_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.collection_reports_id_seq OWNED BY public.collection_reports.id;


--
-- Name: collections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.collections (
    id integer NOT NULL,
    user_id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text DEFAULT ''::text,
    is_public boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: collections_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.collections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: collections_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.collections_id_seq OWNED BY public.collections.id;


--
-- Name: follows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.follows (
    id integer NOT NULL,
    follower_id integer NOT NULL,
    following_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: follows_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.follows_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: follows_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.follows_id_seq OWNED BY public.follows.id;


--
-- Name: game_likes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.game_likes (
    id integer NOT NULL,
    igdb_game_id integer NOT NULL,
    user_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: game_likes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.game_likes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: game_likes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.game_likes_id_seq OWNED BY public.game_likes.id;


--
-- Name: game_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.game_sessions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    igdb_game_id integer NOT NULL,
    duration_minutes integer NOT NULL,
    source character varying(20) DEFAULT 'desktop'::character varying NOT NULL,
    started_at timestamp with time zone,
    ended_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT game_sessions_duration_minutes_check CHECK ((duration_minutes > 0))
);


--
-- Name: game_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.game_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: game_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.game_sessions_id_seq OWNED BY public.game_sessions.id;


--
-- Name: igdb_cache; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.igdb_cache (
    id integer NOT NULL,
    igdb_id integer NOT NULL,
    slug text,
    name text,
    data jsonb,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: igdb_cache_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.igdb_cache_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: igdb_cache_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.igdb_cache_id_seq OWNED BY public.igdb_cache.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    recipient_id integer NOT NULL,
    actor_id integer,
    type text NOT NULL,
    entity_id text NOT NULL,
    metadata jsonb DEFAULT '{}'::jsonb,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: profile_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profile_reports (
    id integer NOT NULL,
    reported_user_id integer NOT NULL,
    reporter_id integer NOT NULL,
    reason text NOT NULL,
    details text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: profile_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.profile_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profile_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.profile_reports_id_seq OWNED BY public.profile_reports.id;


--
-- Name: review_comment_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review_comment_reports (
    id integer NOT NULL,
    comment_id integer NOT NULL,
    user_id integer NOT NULL,
    reason text NOT NULL,
    details text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: review_comment_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_comment_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: review_comment_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_comment_reports_id_seq OWNED BY public.review_comment_reports.id;


--
-- Name: review_comments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review_comments (
    id integer NOT NULL,
    review_id integer NOT NULL,
    user_id integer NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: review_comments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_comments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: review_comments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_comments_id_seq OWNED BY public.review_comments.id;


--
-- Name: review_likes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review_likes (
    id integer NOT NULL,
    review_id integer NOT NULL,
    user_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: review_likes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_likes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: review_likes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_likes_id_seq OWNED BY public.review_likes.id;


--
-- Name: review_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review_reports (
    id integer NOT NULL,
    review_id integer NOT NULL,
    user_id integer NOT NULL,
    reason text NOT NULL,
    details text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: review_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: review_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_reports_id_seq OWNED BY public.review_reports.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id integer NOT NULL,
    user_id integer NOT NULL,
    igdb_game_id integer NOT NULL,
    rating numeric(2,1),
    status character varying(20),
    sub_status character varying(50),
    platform character varying(100),
    contains_spoiler boolean DEFAULT false NOT NULL,
    content text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: steam_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.steam_accounts (
    id integer NOT NULL,
    user_id integer NOT NULL,
    steam_id64 character varying(20) NOT NULL,
    persona_name text,
    avatar_url text,
    profile_url text,
    library_visible boolean,
    auto_sync boolean DEFAULT false NOT NULL,
    last_sync_at timestamp with time zone,
    last_sync_status character varying(20),
    linked_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: steam_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.steam_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: steam_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.steam_accounts_id_seq OWNED BY public.steam_accounts.id;


--
-- Name: steam_achievement_schema; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.steam_achievement_schema (
    steam_appid integer NOT NULL,
    api_name text NOT NULL,
    display_name text,
    description text,
    icon_url text,
    icon_gray_url text,
    hidden boolean DEFAULT false NOT NULL,
    global_percent numeric(5,2),
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: steam_igdb_map; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.steam_igdb_map (
    steam_appid integer NOT NULL,
    igdb_game_id integer,
    match_status character varying(20) NOT NULL,
    resolved_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: steam_library; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.steam_library (
    user_id integer NOT NULL,
    steam_appid integer NOT NULL,
    name text,
    playtime_minutes integer DEFAULT 0 NOT NULL,
    playtime_2weeks_min integer DEFAULT 0 NOT NULL,
    last_played_at timestamp with time zone,
    achievements_total integer,
    achievements_unlocked integer,
    ignored boolean DEFAULT false NOT NULL,
    last_seen_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: steam_price_cache; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.steam_price_cache (
    steam_appid integer NOT NULL,
    country_code character varying(5) DEFAULT 'US'::character varying NOT NULL,
    currency character varying(10),
    initial_price integer,
    final_price integer,
    discount_percent integer DEFAULT 0 NOT NULL,
    initial_formatted text,
    final_formatted text,
    is_free boolean DEFAULT false NOT NULL,
    coming_soon boolean DEFAULT false NOT NULL,
    available boolean DEFAULT true NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: steamspy_tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.steamspy_tags (
    steam_appid integer NOT NULL,
    tags jsonb DEFAULT '{}'::jsonb NOT NULL,
    top_tags text[] DEFAULT '{}'::text[] NOT NULL,
    subgenres text[] DEFAULT '{}'::text[] NOT NULL,
    mechanics text[] DEFAULT '{}'::text[] NOT NULL,
    settings text[] DEFAULT '{}'::text[] NOT NULL,
    genres text[] DEFAULT '{}'::text[] NOT NULL,
    positive integer,
    negative integer,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: user_badges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_badges (
    id integer NOT NULL,
    user_id integer NOT NULL,
    badge_slug character varying(64) NOT NULL,
    unlocked_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    seen_at timestamp with time zone
);


--
-- Name: user_badges_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.user_badges_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: user_badges_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.user_badges_id_seq OWNED BY public.user_badges.id;


--
-- Name: user_games; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_games (
    id integer NOT NULL,
    user_id integer NOT NULL,
    igdb_game_id integer NOT NULL,
    status character varying(20) DEFAULT 'completed'::character varying NOT NULL,
    rating numeric(2,1),
    completed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    source character varying(10) DEFAULT 'manual'::character varying NOT NULL,
    status_set_by character varying(10) DEFAULT 'user'::character varying NOT NULL,
    steam_appid integer,
    playtime_minutes integer,
    last_played_at timestamp with time zone,
    was_backlogged boolean DEFAULT false NOT NULL
);


--
-- Name: user_games_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.user_games_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: user_games_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.user_games_id_seq OWNED BY public.user_games.id;


--
-- Name: user_steam_achievements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_steam_achievements (
    user_id integer NOT NULL,
    steam_appid integer NOT NULL,
    api_name text NOT NULL,
    unlocked boolean DEFAULT false NOT NULL,
    unlocked_at timestamp with time zone
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(15) NOT NULL,
    email character varying(255),
    password text,
    role character varying(20) DEFAULT 'user'::character varying NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    is_profile_public boolean DEFAULT true NOT NULL,
    avatar_url text,
    avatar_static_url text,
    banner_url text,
    bio text,
    social_twitch text,
    social_discord text,
    social_steam text,
    last_username_change timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    featured_badges character varying(32)[] DEFAULT '{}'::character varying[] NOT NULL,
    is_supporter boolean DEFAULT false NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: wishlist_price_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wishlist_price_alerts (
    user_id integer NOT NULL,
    steam_appid integer NOT NULL,
    igdb_game_id integer NOT NULL,
    last_notified_discount integer DEFAULT 0 NOT NULL,
    last_notified_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: activity_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs ALTER COLUMN id SET DEFAULT nextval('public.activity_logs_id_seq'::regclass);


--
-- Name: collection_comment_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comment_reports ALTER COLUMN id SET DEFAULT nextval('public.collection_comment_reports_id_seq'::regclass);


--
-- Name: collection_comments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comments ALTER COLUMN id SET DEFAULT nextval('public.collection_comments_id_seq'::regclass);


--
-- Name: collection_games id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_games ALTER COLUMN id SET DEFAULT nextval('public.collection_games_id_seq'::regclass);


--
-- Name: collection_likes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_likes ALTER COLUMN id SET DEFAULT nextval('public.collection_likes_id_seq'::regclass);


--
-- Name: collection_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_reports ALTER COLUMN id SET DEFAULT nextval('public.collection_reports_id_seq'::regclass);


--
-- Name: collections id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collections ALTER COLUMN id SET DEFAULT nextval('public.collections_id_seq'::regclass);


--
-- Name: follows id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows ALTER COLUMN id SET DEFAULT nextval('public.follows_id_seq'::regclass);


--
-- Name: game_likes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_likes ALTER COLUMN id SET DEFAULT nextval('public.game_likes_id_seq'::regclass);


--
-- Name: game_sessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_sessions ALTER COLUMN id SET DEFAULT nextval('public.game_sessions_id_seq'::regclass);


--
-- Name: igdb_cache id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.igdb_cache ALTER COLUMN id SET DEFAULT nextval('public.igdb_cache_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: profile_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_reports ALTER COLUMN id SET DEFAULT nextval('public.profile_reports_id_seq'::regclass);


--
-- Name: review_comment_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comment_reports ALTER COLUMN id SET DEFAULT nextval('public.review_comment_reports_id_seq'::regclass);


--
-- Name: review_comments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comments ALTER COLUMN id SET DEFAULT nextval('public.review_comments_id_seq'::regclass);


--
-- Name: review_likes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_likes ALTER COLUMN id SET DEFAULT nextval('public.review_likes_id_seq'::regclass);


--
-- Name: review_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_reports ALTER COLUMN id SET DEFAULT nextval('public.review_reports_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: steam_accounts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_accounts ALTER COLUMN id SET DEFAULT nextval('public.steam_accounts_id_seq'::regclass);


--
-- Name: user_badges id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges ALTER COLUMN id SET DEFAULT nextval('public.user_badges_id_seq'::regclass);


--
-- Name: user_games id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_games ALTER COLUMN id SET DEFAULT nextval('public.user_games_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: badge_definitions badge_definitions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badge_definitions
    ADD CONSTRAINT badge_definitions_pkey PRIMARY KEY (slug);


--
-- Name: collection_comment_reports collection_comment_reports_comment_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comment_reports
    ADD CONSTRAINT collection_comment_reports_comment_id_user_id_key UNIQUE (comment_id, user_id);


--
-- Name: collection_comment_reports collection_comment_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comment_reports
    ADD CONSTRAINT collection_comment_reports_pkey PRIMARY KEY (id);


--
-- Name: collection_comments collection_comments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comments
    ADD CONSTRAINT collection_comments_pkey PRIMARY KEY (id);


--
-- Name: collection_games collection_games_collection_id_igdb_game_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_games
    ADD CONSTRAINT collection_games_collection_id_igdb_game_id_key UNIQUE (collection_id, igdb_game_id);


--
-- Name: collection_games collection_games_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_games
    ADD CONSTRAINT collection_games_pkey PRIMARY KEY (id);


--
-- Name: collection_likes collection_likes_collection_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_likes
    ADD CONSTRAINT collection_likes_collection_id_user_id_key UNIQUE (collection_id, user_id);


--
-- Name: collection_likes collection_likes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_likes
    ADD CONSTRAINT collection_likes_pkey PRIMARY KEY (id);


--
-- Name: collection_reports collection_reports_collection_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_reports
    ADD CONSTRAINT collection_reports_collection_id_user_id_key UNIQUE (collection_id, user_id);


--
-- Name: collection_reports collection_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_reports
    ADD CONSTRAINT collection_reports_pkey PRIMARY KEY (id);


--
-- Name: collections collections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collections
    ADD CONSTRAINT collections_pkey PRIMARY KEY (id);


--
-- Name: follows follows_follower_id_following_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_follower_id_following_id_key UNIQUE (follower_id, following_id);


--
-- Name: follows follows_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_pkey PRIMARY KEY (id);


--
-- Name: game_likes game_likes_igdb_game_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_likes
    ADD CONSTRAINT game_likes_igdb_game_id_user_id_key UNIQUE (igdb_game_id, user_id);


--
-- Name: game_likes game_likes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_likes
    ADD CONSTRAINT game_likes_pkey PRIMARY KEY (id);


--
-- Name: game_sessions game_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_sessions
    ADD CONSTRAINT game_sessions_pkey PRIMARY KEY (id);


--
-- Name: igdb_cache igdb_cache_igdb_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.igdb_cache
    ADD CONSTRAINT igdb_cache_igdb_id_key UNIQUE (igdb_id);


--
-- Name: igdb_cache igdb_cache_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.igdb_cache
    ADD CONSTRAINT igdb_cache_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: profile_reports profile_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_reports
    ADD CONSTRAINT profile_reports_pkey PRIMARY KEY (id);


--
-- Name: review_comment_reports review_comment_reports_comment_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comment_reports
    ADD CONSTRAINT review_comment_reports_comment_id_user_id_key UNIQUE (comment_id, user_id);


--
-- Name: review_comment_reports review_comment_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comment_reports
    ADD CONSTRAINT review_comment_reports_pkey PRIMARY KEY (id);


--
-- Name: review_comments review_comments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comments
    ADD CONSTRAINT review_comments_pkey PRIMARY KEY (id);


--
-- Name: review_likes review_likes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_likes
    ADD CONSTRAINT review_likes_pkey PRIMARY KEY (id);


--
-- Name: review_likes review_likes_review_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_likes
    ADD CONSTRAINT review_likes_review_id_user_id_key UNIQUE (review_id, user_id);


--
-- Name: review_reports review_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_pkey PRIMARY KEY (id);


--
-- Name: review_reports review_reports_review_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_review_id_user_id_key UNIQUE (review_id, user_id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: reviews reviews_user_id_igdb_game_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_user_id_igdb_game_id_key UNIQUE (user_id, igdb_game_id);


--
-- Name: steam_accounts steam_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_accounts
    ADD CONSTRAINT steam_accounts_pkey PRIMARY KEY (id);


--
-- Name: steam_accounts steam_accounts_steam_id64_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_accounts
    ADD CONSTRAINT steam_accounts_steam_id64_key UNIQUE (steam_id64);


--
-- Name: steam_accounts steam_accounts_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_accounts
    ADD CONSTRAINT steam_accounts_user_id_key UNIQUE (user_id);


--
-- Name: steam_achievement_schema steam_achievement_schema_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_achievement_schema
    ADD CONSTRAINT steam_achievement_schema_pkey PRIMARY KEY (steam_appid, api_name);


--
-- Name: steam_igdb_map steam_igdb_map_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_igdb_map
    ADD CONSTRAINT steam_igdb_map_pkey PRIMARY KEY (steam_appid);


--
-- Name: steam_library steam_library_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_library
    ADD CONSTRAINT steam_library_pkey PRIMARY KEY (user_id, steam_appid);


--
-- Name: steam_price_cache steam_price_cache_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_price_cache
    ADD CONSTRAINT steam_price_cache_pkey PRIMARY KEY (steam_appid, country_code);


--
-- Name: steamspy_tags steamspy_tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steamspy_tags
    ADD CONSTRAINT steamspy_tags_pkey PRIMARY KEY (steam_appid);


--
-- Name: user_badges user_badges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges
    ADD CONSTRAINT user_badges_pkey PRIMARY KEY (id);


--
-- Name: user_badges user_badges_user_id_badge_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges
    ADD CONSTRAINT user_badges_user_id_badge_slug_key UNIQUE (user_id, badge_slug);


--
-- Name: user_games user_games_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_games
    ADD CONSTRAINT user_games_pkey PRIMARY KEY (id);


--
-- Name: user_games user_games_user_id_igdb_game_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_games
    ADD CONSTRAINT user_games_user_id_igdb_game_id_key UNIQUE (user_id, igdb_game_id);


--
-- Name: user_steam_achievements user_steam_achievements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_steam_achievements
    ADD CONSTRAINT user_steam_achievements_pkey PRIMARY KEY (user_id, steam_appid, api_name);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: wishlist_price_alerts wishlist_price_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_price_alerts
    ADD CONSTRAINT wishlist_price_alerts_pkey PRIMARY KEY (user_id, steam_appid);


--
-- Name: idx_activity_logs_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_activity_logs_user_id ON public.activity_logs USING btree (user_id, created_at DESC);


--
-- Name: idx_badge_definitions_group; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_badge_definitions_group ON public.badge_definitions USING btree (group_key, tier);


--
-- Name: idx_collection_comment_reports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_comment_reports_status ON public.collection_comment_reports USING btree (status);


--
-- Name: idx_collection_comments_collection_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_comments_collection_id ON public.collection_comments USING btree (collection_id);


--
-- Name: idx_collection_games_collection_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_games_collection_id ON public.collection_games USING btree (collection_id);


--
-- Name: idx_collection_games_igdb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_games_igdb ON public.collection_games USING btree (igdb_game_id);


--
-- Name: idx_collection_games_igdb_game_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_games_igdb_game_id ON public.collection_games USING btree (igdb_game_id);


--
-- Name: idx_collection_likes_collection_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_likes_collection_id ON public.collection_likes USING btree (collection_id);


--
-- Name: idx_collection_likes_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_likes_user_id ON public.collection_likes USING btree (user_id);


--
-- Name: idx_collection_reports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collection_reports_status ON public.collection_reports USING btree (status);


--
-- Name: idx_collections_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_collections_user_id ON public.collections USING btree (user_id);


--
-- Name: idx_follows_follower_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_follows_follower_id ON public.follows USING btree (follower_id);


--
-- Name: idx_follows_following_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_follows_following_id ON public.follows USING btree (following_id);


--
-- Name: idx_game_likes_igdb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_likes_igdb ON public.game_likes USING btree (igdb_game_id);


--
-- Name: idx_game_likes_igdb_game_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_likes_igdb_game_id ON public.game_likes USING btree (igdb_game_id);


--
-- Name: idx_game_likes_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_likes_user_id ON public.game_likes USING btree (user_id);


--
-- Name: idx_game_sessions_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_sessions_user_id ON public.game_sessions USING btree (user_id);


--
-- Name: idx_game_sessions_user_source; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_sessions_user_source ON public.game_sessions USING btree (user_id, source, duration_minutes);


--
-- Name: idx_igdb_cache_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_igdb_cache_slug ON public.igdb_cache USING btree (slug);


--
-- Name: idx_notifications_recipient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_recipient ON public.notifications USING btree (recipient_id, is_read, created_at DESC);


--
-- Name: idx_profile_reports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_profile_reports_status ON public.profile_reports USING btree (status);


--
-- Name: idx_review_comment_reports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_review_comment_reports_status ON public.review_comment_reports USING btree (status);


--
-- Name: idx_review_comments_review_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_review_comments_review_id ON public.review_comments USING btree (review_id);


--
-- Name: idx_review_likes_review_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_review_likes_review_id ON public.review_likes USING btree (review_id);


--
-- Name: idx_review_reports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_review_reports_status ON public.review_reports USING btree (status);


--
-- Name: idx_reviews_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reviews_created_at ON public.reviews USING btree (created_at DESC);


--
-- Name: idx_reviews_igdb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reviews_igdb ON public.reviews USING btree (igdb_game_id);


--
-- Name: idx_reviews_igdb_game_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reviews_igdb_game_id ON public.reviews USING btree (igdb_game_id);


--
-- Name: idx_reviews_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reviews_user_id ON public.reviews USING btree (user_id);


--
-- Name: idx_steam_accounts_auto_sync; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_steam_accounts_auto_sync ON public.steam_accounts USING btree (auto_sync, last_sync_at) WHERE (auto_sync = true);


--
-- Name: idx_steam_igdb_map_igdb_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_steam_igdb_map_igdb_status ON public.steam_igdb_map USING btree (igdb_game_id, match_status) WHERE (igdb_game_id IS NOT NULL);


--
-- Name: idx_steam_library_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_steam_library_user ON public.steam_library USING btree (user_id);


--
-- Name: idx_steamspy_tags_mechanics; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_steamspy_tags_mechanics ON public.steamspy_tags USING gin (mechanics);


--
-- Name: idx_steamspy_tags_settings; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_steamspy_tags_settings ON public.steamspy_tags USING gin (settings);


--
-- Name: idx_steamspy_tags_subgenres; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_steamspy_tags_subgenres ON public.steamspy_tags USING gin (subgenres);


--
-- Name: idx_user_badges_featured; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_badges_featured ON public.user_badges USING btree (user_id, is_featured) WHERE (is_featured = true);


--
-- Name: idx_user_badges_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_badges_user_id ON public.user_badges USING btree (user_id);


--
-- Name: idx_user_games_igdb_game_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_games_igdb_game_id ON public.user_games USING btree (igdb_game_id);


--
-- Name: idx_user_games_igdb_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_games_igdb_status ON public.user_games USING btree (igdb_game_id, status);


--
-- Name: idx_user_games_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_games_status ON public.user_games USING btree (user_id, status);


--
-- Name: idx_user_games_steam_appid; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_games_steam_appid ON public.user_games USING btree (steam_appid) WHERE (steam_appid IS NOT NULL);


--
-- Name: idx_user_games_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_games_user_id ON public.user_games USING btree (user_id);


--
-- Name: idx_user_games_user_status_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_games_user_status_created ON public.user_games USING btree (user_id, status, created_at DESC);


--
-- Name: idx_user_steam_achievements_user_unlocked; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_steam_achievements_user_unlocked ON public.user_steam_achievements USING btree (user_id, steam_appid) WHERE (unlocked = true);


--
-- Name: activity_logs activity_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: collection_comment_reports collection_comment_reports_comment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comment_reports
    ADD CONSTRAINT collection_comment_reports_comment_id_fkey FOREIGN KEY (comment_id) REFERENCES public.collection_comments(id) ON DELETE CASCADE;


--
-- Name: collection_comment_reports collection_comment_reports_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comment_reports
    ADD CONSTRAINT collection_comment_reports_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: collection_comments collection_comments_collection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comments
    ADD CONSTRAINT collection_comments_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES public.collections(id) ON DELETE CASCADE;


--
-- Name: collection_comments collection_comments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_comments
    ADD CONSTRAINT collection_comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: collection_games collection_games_collection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_games
    ADD CONSTRAINT collection_games_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES public.collections(id) ON DELETE CASCADE;


--
-- Name: collection_likes collection_likes_collection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_likes
    ADD CONSTRAINT collection_likes_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES public.collections(id) ON DELETE CASCADE;


--
-- Name: collection_likes collection_likes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_likes
    ADD CONSTRAINT collection_likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: collection_reports collection_reports_collection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_reports
    ADD CONSTRAINT collection_reports_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES public.collections(id) ON DELETE CASCADE;


--
-- Name: collection_reports collection_reports_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collection_reports
    ADD CONSTRAINT collection_reports_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: collections collections_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.collections
    ADD CONSTRAINT collections_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: follows follows_follower_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_follower_id_fkey FOREIGN KEY (follower_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: follows follows_following_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_following_id_fkey FOREIGN KEY (following_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: game_likes game_likes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_likes
    ADD CONSTRAINT game_likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: game_sessions game_sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_sessions
    ADD CONSTRAINT game_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_actor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_recipient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_recipient_id_fkey FOREIGN KEY (recipient_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: profile_reports profile_reports_reported_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_reports
    ADD CONSTRAINT profile_reports_reported_user_id_fkey FOREIGN KEY (reported_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: profile_reports profile_reports_reporter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_reports
    ADD CONSTRAINT profile_reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: review_comment_reports review_comment_reports_comment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comment_reports
    ADD CONSTRAINT review_comment_reports_comment_id_fkey FOREIGN KEY (comment_id) REFERENCES public.review_comments(id) ON DELETE CASCADE;


--
-- Name: review_comment_reports review_comment_reports_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comment_reports
    ADD CONSTRAINT review_comment_reports_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: review_comments review_comments_review_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comments
    ADD CONSTRAINT review_comments_review_id_fkey FOREIGN KEY (review_id) REFERENCES public.reviews(id) ON DELETE CASCADE;


--
-- Name: review_comments review_comments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_comments
    ADD CONSTRAINT review_comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: review_likes review_likes_review_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_likes
    ADD CONSTRAINT review_likes_review_id_fkey FOREIGN KEY (review_id) REFERENCES public.reviews(id) ON DELETE CASCADE;


--
-- Name: review_likes review_likes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_likes
    ADD CONSTRAINT review_likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: review_reports review_reports_review_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_review_id_fkey FOREIGN KEY (review_id) REFERENCES public.reviews(id) ON DELETE CASCADE;


--
-- Name: review_reports review_reports_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: steam_accounts steam_accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_accounts
    ADD CONSTRAINT steam_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: steam_library steam_library_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.steam_library
    ADD CONSTRAINT steam_library_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_badges user_badges_badge_slug_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges
    ADD CONSTRAINT user_badges_badge_slug_fkey FOREIGN KEY (badge_slug) REFERENCES public.badge_definitions(slug) ON DELETE CASCADE;


--
-- Name: user_badges user_badges_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges
    ADD CONSTRAINT user_badges_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_games user_games_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_games
    ADD CONSTRAINT user_games_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_steam_achievements user_steam_achievements_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_steam_achievements
    ADD CONSTRAINT user_steam_achievements_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: wishlist_price_alerts wishlist_price_alerts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_price_alerts
    ADD CONSTRAINT wishlist_price_alerts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict d7ft6NlFYbXfKhh3LSFyHDXJuSPRUarkDaEFHrvaQl4LkqwRyysJFFLAtogQ10C

