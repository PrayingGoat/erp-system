--
-- PostgreSQL database dump
--

-- Dumped from database version 16.4
-- Dumped by pg_dump version 16.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.utilisateurs DROP CONSTRAINT IF EXISTS utilisateurs_site_id_fkey;
ALTER TABLE IF EXISTS ONLY public.user_roles DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.user_roles DROP CONSTRAINT IF EXISTS user_roles_role_id_fkey;
ALTER TABLE IF EXISTS ONLY public.user_roles DROP CONSTRAINT IF EXISTS user_roles_assigned_by_fkey;
ALTER TABLE IF EXISTS ONLY public.unites DROP CONSTRAINT IF EXISTS unites_societe_id_fkey;
ALTER TABLE IF EXISTS ONLY public.tiers DROP CONSTRAINT IF EXISTS tiers_societe_id_fkey;
ALTER TABLE IF EXISTS ONLY public.taxes DROP CONSTRAINT IF EXISTS taxes_societe_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_quant DROP CONSTRAINT IF EXISTS stock_quant_lot_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_quant DROP CONSTRAINT IF EXISTS stock_quant_emplacement_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_quant DROP CONSTRAINT IF EXISTS stock_quant_article_id_fkey;
ALTER TABLE IF EXISTS ONLY public.sites DROP CONSTRAINT IF EXISTS sites_societe_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mouvements_stock DROP CONSTRAINT IF EXISTS mouvements_stock_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mouvements_stock DROP CONSTRAINT IF EXISTS mouvements_stock_lot_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mouvements_stock DROP CONSTRAINT IF EXISTS mouvements_stock_emplacement_src_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mouvements_stock DROP CONSTRAINT IF EXISTS mouvements_stock_emplacement_dest_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mouvements_stock DROP CONSTRAINT IF EXISTS mouvements_stock_article_id_fkey;
ALTER TABLE IF EXISTS ONLY public.lots DROP CONSTRAINT IF EXISTS lots_article_id_fkey;
ALTER TABLE IF EXISTS ONLY public.familles_article DROP CONSTRAINT IF EXISTS familles_article_societe_id_fkey;
ALTER TABLE IF EXISTS ONLY public.familles_article DROP CONSTRAINT IF EXISTS familles_article_parent_id_fkey;
ALTER TABLE IF EXISTS ONLY public.emplacements DROP CONSTRAINT IF EXISTS emplacements_depot_id_fkey;
ALTER TABLE IF EXISTS ONLY public.depots DROP CONSTRAINT IF EXISTS depots_site_id_fkey;
ALTER TABLE IF EXISTS ONLY public.depots DROP CONSTRAINT IF EXISTS depots_responsable_id_fkey;
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.articles DROP CONSTRAINT IF EXISTS articles_unite_stock_id_fkey;
ALTER TABLE IF EXISTS ONLY public.articles_tarifs DROP CONSTRAINT IF EXISTS articles_tarifs_tiers_id_fkey;
ALTER TABLE IF EXISTS ONLY public.articles_tarifs DROP CONSTRAINT IF EXISTS articles_tarifs_article_id_fkey;
ALTER TABLE IF EXISTS ONLY public.articles DROP CONSTRAINT IF EXISTS articles_societe_id_fkey;
ALTER TABLE IF EXISTS ONLY public.articles DROP CONSTRAINT IF EXISTS articles_famille_id_fkey;
DROP TRIGGER IF EXISTS trg_tiers_update ON public.tiers;
DROP TRIGGER IF EXISTS trg_societes_update ON public.societes;
DROP TRIGGER IF EXISTS trg_articles_update ON public.articles;
DROP INDEX IF EXISTS public.idx_stock_quant_emplacement;
DROP INDEX IF EXISTS public.idx_stock_quant_article;
DROP INDEX IF EXISTS public.idx_mvmts_date;
DROP INDEX IF EXISTS public.idx_mvmts_article;
DROP INDEX IF EXISTS public.idx_articles_fulltext;
ALTER TABLE IF EXISTS ONLY public.utilisateurs DROP CONSTRAINT IF EXISTS utilisateurs_username_key;
ALTER TABLE IF EXISTS ONLY public.utilisateurs DROP CONSTRAINT IF EXISTS utilisateurs_pkey;
ALTER TABLE IF EXISTS ONLY public.utilisateurs DROP CONSTRAINT IF EXISTS utilisateurs_email_key;
ALTER TABLE IF EXISTS ONLY public.user_roles DROP CONSTRAINT IF EXISTS user_roles_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_quant DROP CONSTRAINT IF EXISTS uq_stock_quant;
ALTER TABLE IF EXISTS ONLY public.unites DROP CONSTRAINT IF EXISTS unites_societe_id_code_key;
ALTER TABLE IF EXISTS ONLY public.unites DROP CONSTRAINT IF EXISTS unites_pkey;
ALTER TABLE IF EXISTS ONLY public.tiers DROP CONSTRAINT IF EXISTS tiers_societe_id_code_key;
ALTER TABLE IF EXISTS ONLY public.tiers DROP CONSTRAINT IF EXISTS tiers_pkey;
ALTER TABLE IF EXISTS ONLY public.taxes DROP CONSTRAINT IF EXISTS taxes_societe_id_code_key;
ALTER TABLE IF EXISTS ONLY public.taxes DROP CONSTRAINT IF EXISTS taxes_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_quant DROP CONSTRAINT IF EXISTS stock_quant_pkey;
ALTER TABLE IF EXISTS ONLY public.societes DROP CONSTRAINT IF EXISTS societes_pkey;
ALTER TABLE IF EXISTS ONLY public.societes DROP CONSTRAINT IF EXISTS societes_code_key;
ALTER TABLE IF EXISTS ONLY public.sites DROP CONSTRAINT IF EXISTS sites_societe_id_code_key;
ALTER TABLE IF EXISTS ONLY public.sites DROP CONSTRAINT IF EXISTS sites_pkey;
ALTER TABLE IF EXISTS ONLY public.roles DROP CONSTRAINT IF EXISTS roles_pkey;
ALTER TABLE IF EXISTS ONLY public.roles DROP CONSTRAINT IF EXISTS roles_code_key;
ALTER TABLE IF EXISTS ONLY public.mouvements_stock DROP CONSTRAINT IF EXISTS mouvements_stock_pkey;
ALTER TABLE IF EXISTS ONLY public.lots DROP CONSTRAINT IF EXISTS lots_pkey;
ALTER TABLE IF EXISTS ONLY public.lots DROP CONSTRAINT IF EXISTS lots_article_id_numero_lot_key;
ALTER TABLE IF EXISTS ONLY public.familles_article DROP CONSTRAINT IF EXISTS familles_article_societe_id_nom_key;
ALTER TABLE IF EXISTS ONLY public.familles_article DROP CONSTRAINT IF EXISTS familles_article_pkey;
ALTER TABLE IF EXISTS ONLY public.emplacements DROP CONSTRAINT IF EXISTS emplacements_pkey;
ALTER TABLE IF EXISTS ONLY public.emplacements DROP CONSTRAINT IF EXISTS emplacements_depot_id_code_key;
ALTER TABLE IF EXISTS ONLY public.depots DROP CONSTRAINT IF EXISTS depots_site_id_code_key;
ALTER TABLE IF EXISTS ONLY public.depots DROP CONSTRAINT IF EXISTS depots_pkey;
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_pkey;
ALTER TABLE IF EXISTS ONLY public.articles_tarifs DROP CONSTRAINT IF EXISTS articles_tarifs_pkey;
ALTER TABLE IF EXISTS ONLY public.articles DROP CONSTRAINT IF EXISTS articles_societe_id_code_key;
ALTER TABLE IF EXISTS ONLY public.articles DROP CONSTRAINT IF EXISTS articles_pkey;
DROP TABLE IF EXISTS public.utilisateurs;
DROP TABLE IF EXISTS public.user_roles;
DROP TABLE IF EXISTS public.unites;
DROP TABLE IF EXISTS public.tiers;
DROP TABLE IF EXISTS public.taxes;
DROP TABLE IF EXISTS public.stock_quant;
DROP TABLE IF EXISTS public.societes;
DROP TABLE IF EXISTS public.sites;
DROP TABLE IF EXISTS public.roles;
DROP TABLE IF EXISTS public.mouvements_stock;
DROP TABLE IF EXISTS public.lots;
DROP TABLE IF EXISTS public.familles_article;
DROP TABLE IF EXISTS public.emplacements;
DROP TABLE IF EXISTS public.depots;
DROP TABLE IF EXISTS public.audit_logs;
DROP TABLE IF EXISTS public.articles_tarifs;
DROP TABLE IF EXISTS public.articles;
DROP FUNCTION IF EXISTS public.update_timestamp();
DROP EXTENSION IF EXISTS "uuid-ossp";
--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: update_timestamp(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_timestamp() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: articles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.articles (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    societe_id uuid NOT NULL,
    famille_id uuid,
    code character varying(50) NOT NULL,
    designation character varying(255) NOT NULL,
    type_article character varying(20) NOT NULL,
    unite_stock_id uuid,
    cout_standard numeric(18,2) DEFAULT 0,
    prix_vente_base numeric(18,2) DEFAULT 0,
    gestion_stock boolean DEFAULT true,
    gestion_lot boolean DEFAULT false,
    gestion_serie boolean DEFAULT false,
    seuil_alerte numeric(12,3) DEFAULT 0,
    actif boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT articles_type_article_check CHECK (((type_article)::text = ANY ((ARRAY['stockable'::character varying, 'service'::character varying, 'consommable'::character varying])::text[])))
);


--
-- Name: articles_tarifs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.articles_tarifs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    article_id uuid NOT NULL,
    tiers_id uuid,
    quantite_min numeric(12,3) DEFAULT 1,
    prix_vente numeric(18,2) NOT NULL,
    date_debut timestamp with time zone,
    date_fin timestamp with time zone,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    action_time timestamp with time zone DEFAULT now(),
    user_id uuid,
    table_name character varying(100) NOT NULL,
    record_id uuid,
    action_type character varying(10) NOT NULL,
    old_data jsonb,
    new_data jsonb,
    ip_address character varying(45),
    user_agent text
);


--
-- Name: depots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.depots (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    site_id uuid NOT NULL,
    code character varying(50) NOT NULL,
    nom character varying(255) NOT NULL,
    adresse text,
    responsable_id uuid,
    actif boolean DEFAULT true
);


--
-- Name: emplacements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.emplacements (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    depot_id uuid NOT NULL,
    type_emplacement character varying(20) DEFAULT 'stock'::character varying,
    code character varying(50) NOT NULL,
    chemin_localistion character varying(255)
);


--
-- Name: familles_article; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.familles_article (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    societe_id uuid NOT NULL,
    parent_id uuid,
    nom character varying(100) NOT NULL
);


--
-- Name: lots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lots (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    article_id uuid NOT NULL,
    numero_lot character varying(100) NOT NULL,
    date_fabrication date,
    dlc date,
    dluo date,
    ref_externe character varying(100),
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: mouvements_stock; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mouvements_stock (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    date_mouvement timestamp with time zone DEFAULT now(),
    article_id uuid NOT NULL,
    lot_id uuid,
    emplacement_src_id uuid,
    emplacement_dest_id uuid,
    quantite numeric(12,3) NOT NULL,
    type_mouvement character varying(50) NOT NULL,
    ref_document character varying(100),
    user_id uuid,
    cout_unitaire numeric(18,2)
);


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    code character varying(50) NOT NULL,
    designation character varying(100) NOT NULL,
    description text
);


--
-- Name: sites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sites (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    societe_id uuid NOT NULL,
    code character varying(50) NOT NULL,
    nom character varying(255) NOT NULL,
    adresse text,
    actif boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: societes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.societes (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    code character varying(50) NOT NULL,
    nom character varying(255) NOT NULL,
    adresse text,
    nif character varying(50),
    stat character varying(50),
    rcs character varying(50),
    logo_url text,
    actif boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: stock_quant; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_quant (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    article_id uuid NOT NULL,
    emplacement_id uuid NOT NULL,
    lot_id uuid,
    quantite numeric(12,3) DEFAULT 0 NOT NULL,
    quantite_reservee numeric(12,3) DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: taxes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.taxes (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    societe_id uuid NOT NULL,
    code character varying(20) NOT NULL,
    nom character varying(100) NOT NULL,
    taux numeric(5,2) DEFAULT 20.00 NOT NULL,
    compte_comptable character varying(50),
    actif boolean DEFAULT true
);


--
-- Name: tiers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tiers (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    societe_id uuid NOT NULL,
    code character varying(50) NOT NULL,
    nom_legal character varying(255) NOT NULL,
    type_tiers character varying(20) NOT NULL,
    adresse text,
    telephone character varying(50),
    email character varying(255),
    nif character varying(50),
    stat character varying(50),
    delai_paiement_jours integer DEFAULT 0,
    plafond_credit numeric(18,2) DEFAULT 0,
    actif boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT tiers_type_tiers_check CHECK (((type_tiers)::text = ANY ((ARRAY['client'::character varying, 'fournisseur'::character varying, 'mixte'::character varying])::text[])))
);


--
-- Name: unites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.unites (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    societe_id uuid NOT NULL,
    code character varying(20) NOT NULL,
    libelle character varying(100) NOT NULL,
    actif boolean DEFAULT true
);


--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_roles (
    user_id uuid NOT NULL,
    role_id uuid NOT NULL,
    assigned_at timestamp with time zone DEFAULT now(),
    assigned_by uuid
);


--
-- Name: utilisateurs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.utilisateurs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    site_id uuid,
    username character varying(100) NOT NULL,
    password_hash character varying(255) NOT NULL,
    nom_complet character varying(255),
    email character varying(255),
    role character varying(50) DEFAULT 'user'::character varying,
    actif boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Data for Name: articles; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: articles_tarifs; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: depots; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: emplacements; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: familles_article; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: lots; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: mouvements_stock; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.roles (id, code, designation, description) VALUES ('f341c9bb-5b62-48e8-b78c-9b9fbcdbc00f', 'ACHETEUR', 'Responsable des Achats', NULL);
INSERT INTO public.roles (id, code, designation, description) VALUES ('f58a387b-d562-4c71-8f90-54482e413816', 'MAGASINIER', 'Gestionnaire de Stock', NULL);
INSERT INTO public.roles (id, code, designation, description) VALUES ('097cdd45-7049-48eb-b5c8-61cfa667652d', 'VENDEUR', 'Vendeur / Commercial', NULL);
INSERT INTO public.roles (id, code, designation, description) VALUES ('52f28d0f-5b97-437d-9596-02ee7c5ed85f', 'CONTROLEUR', 'Contrôleur de Gestion', NULL);
INSERT INTO public.roles (id, code, designation, description) VALUES ('f421cc76-1e9d-49c0-8043-c92ec8cbfa77', 'DAF', 'Directeur Administratif et Financier', NULL);


--
-- Data for Name: sites; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.sites (id, societe_id, code, nom, adresse, actif, created_at, updated_at) VALUES ('9ab8fab3-e20d-4974-946a-cd7c12b555e2', 'd8135074-be0c-4ab2-b98a-215df5bd3f73', 'SIEGE', 'Siège Social', 'Antananarivo', true, '2026-01-18 15:50:41.292228+03', '2026-01-18 15:50:41.292228+03');


--
-- Data for Name: societes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.societes (id, code, nom, adresse, nif, stat, rcs, logo_url, actif, created_at, updated_at) VALUES ('d8135074-be0c-4ab2-b98a-215df5bd3f73', 'SOC001', 'Ma Société', NULL, 'NIF0001', 'STAT0001', NULL, NULL, true, '2026-01-18 15:50:41.292228+03', '2026-01-18 15:50:41.292228+03');


--
-- Data for Name: stock_quant; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: taxes; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: tiers; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: unites; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: user_roles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.user_roles (user_id, role_id, assigned_at, assigned_by) VALUES ('196480ee-2744-4313-8091-e4962403c920', 'f421cc76-1e9d-49c0-8043-c92ec8cbfa77', '2026-01-18 15:50:41.292228+03', NULL);


--
-- Data for Name: utilisateurs; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.utilisateurs (id, site_id, username, password_hash, nom_complet, email, role, actif, created_at, updated_at) VALUES ('196480ee-2744-4313-8091-e4962403c920', '9ab8fab3-e20d-4974-946a-cd7c12b555e2', 'admin', '$2b$10$9vlWfTXJB0uWAmSSBbfzHONw4wMg0Xnb6OXvMwZoghttim64HymuO', 'Administrateur', 'admin@erp.com', 'DAF', true, '2026-01-18 15:50:41.292228+03', '2026-01-18 15:50:41.292228+03');


--
-- Name: articles articles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_pkey PRIMARY KEY (id);


--
-- Name: articles articles_societe_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_societe_id_code_key UNIQUE (societe_id, code);


--
-- Name: articles_tarifs articles_tarifs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles_tarifs
    ADD CONSTRAINT articles_tarifs_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: depots depots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.depots
    ADD CONSTRAINT depots_pkey PRIMARY KEY (id);


--
-- Name: depots depots_site_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.depots
    ADD CONSTRAINT depots_site_id_code_key UNIQUE (site_id, code);


--
-- Name: emplacements emplacements_depot_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.emplacements
    ADD CONSTRAINT emplacements_depot_id_code_key UNIQUE (depot_id, code);


--
-- Name: emplacements emplacements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.emplacements
    ADD CONSTRAINT emplacements_pkey PRIMARY KEY (id);


--
-- Name: familles_article familles_article_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.familles_article
    ADD CONSTRAINT familles_article_pkey PRIMARY KEY (id);


--
-- Name: familles_article familles_article_societe_id_nom_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.familles_article
    ADD CONSTRAINT familles_article_societe_id_nom_key UNIQUE (societe_id, nom);


--
-- Name: lots lots_article_id_numero_lot_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lots
    ADD CONSTRAINT lots_article_id_numero_lot_key UNIQUE (article_id, numero_lot);


--
-- Name: lots lots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lots
    ADD CONSTRAINT lots_pkey PRIMARY KEY (id);


--
-- Name: mouvements_stock mouvements_stock_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mouvements_stock
    ADD CONSTRAINT mouvements_stock_pkey PRIMARY KEY (id);


--
-- Name: roles roles_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_code_key UNIQUE (code);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: sites sites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_pkey PRIMARY KEY (id);


--
-- Name: sites sites_societe_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_societe_id_code_key UNIQUE (societe_id, code);


--
-- Name: societes societes_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.societes
    ADD CONSTRAINT societes_code_key UNIQUE (code);


--
-- Name: societes societes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.societes
    ADD CONSTRAINT societes_pkey PRIMARY KEY (id);


--
-- Name: stock_quant stock_quant_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_quant
    ADD CONSTRAINT stock_quant_pkey PRIMARY KEY (id);


--
-- Name: taxes taxes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.taxes
    ADD CONSTRAINT taxes_pkey PRIMARY KEY (id);


--
-- Name: taxes taxes_societe_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.taxes
    ADD CONSTRAINT taxes_societe_id_code_key UNIQUE (societe_id, code);


--
-- Name: tiers tiers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tiers
    ADD CONSTRAINT tiers_pkey PRIMARY KEY (id);


--
-- Name: tiers tiers_societe_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tiers
    ADD CONSTRAINT tiers_societe_id_code_key UNIQUE (societe_id, code);


--
-- Name: unites unites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.unites
    ADD CONSTRAINT unites_pkey PRIMARY KEY (id);


--
-- Name: unites unites_societe_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.unites
    ADD CONSTRAINT unites_societe_id_code_key UNIQUE (societe_id, code);


--
-- Name: stock_quant uq_stock_quant; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_quant
    ADD CONSTRAINT uq_stock_quant UNIQUE NULLS NOT DISTINCT (article_id, emplacement_id, lot_id);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (user_id, role_id);


--
-- Name: utilisateurs utilisateurs_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT utilisateurs_email_key UNIQUE (email);


--
-- Name: utilisateurs utilisateurs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT utilisateurs_pkey PRIMARY KEY (id);


--
-- Name: utilisateurs utilisateurs_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT utilisateurs_username_key UNIQUE (username);


--
-- Name: idx_articles_fulltext; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_articles_fulltext ON public.articles USING gin (to_tsvector('french'::regconfig, (((code)::text || ' '::text) || (designation)::text)));


--
-- Name: idx_mvmts_article; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_mvmts_article ON public.mouvements_stock USING btree (article_id);


--
-- Name: idx_mvmts_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_mvmts_date ON public.mouvements_stock USING btree (date_mouvement);


--
-- Name: idx_stock_quant_article; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_quant_article ON public.stock_quant USING btree (article_id);


--
-- Name: idx_stock_quant_emplacement; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stock_quant_emplacement ON public.stock_quant USING btree (emplacement_id);


--
-- Name: articles trg_articles_update; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_articles_update BEFORE UPDATE ON public.articles FOR EACH ROW EXECUTE FUNCTION public.update_timestamp();


--
-- Name: societes trg_societes_update; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_societes_update BEFORE UPDATE ON public.societes FOR EACH ROW EXECUTE FUNCTION public.update_timestamp();


--
-- Name: tiers trg_tiers_update; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_tiers_update BEFORE UPDATE ON public.tiers FOR EACH ROW EXECUTE FUNCTION public.update_timestamp();


--
-- Name: articles articles_famille_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_famille_id_fkey FOREIGN KEY (famille_id) REFERENCES public.familles_article(id);


--
-- Name: articles articles_societe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_societe_id_fkey FOREIGN KEY (societe_id) REFERENCES public.societes(id);


--
-- Name: articles_tarifs articles_tarifs_article_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles_tarifs
    ADD CONSTRAINT articles_tarifs_article_id_fkey FOREIGN KEY (article_id) REFERENCES public.articles(id) ON DELETE CASCADE;


--
-- Name: articles_tarifs articles_tarifs_tiers_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles_tarifs
    ADD CONSTRAINT articles_tarifs_tiers_id_fkey FOREIGN KEY (tiers_id) REFERENCES public.tiers(id);


--
-- Name: articles articles_unite_stock_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_unite_stock_id_fkey FOREIGN KEY (unite_stock_id) REFERENCES public.unites(id);


--
-- Name: audit_logs audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.utilisateurs(id);


--
-- Name: depots depots_responsable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.depots
    ADD CONSTRAINT depots_responsable_id_fkey FOREIGN KEY (responsable_id) REFERENCES public.utilisateurs(id);


--
-- Name: depots depots_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.depots
    ADD CONSTRAINT depots_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: emplacements emplacements_depot_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.emplacements
    ADD CONSTRAINT emplacements_depot_id_fkey FOREIGN KEY (depot_id) REFERENCES public.depots(id);


--
-- Name: familles_article familles_article_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.familles_article
    ADD CONSTRAINT familles_article_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.familles_article(id);


--
-- Name: familles_article familles_article_societe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.familles_article
    ADD CONSTRAINT familles_article_societe_id_fkey FOREIGN KEY (societe_id) REFERENCES public.societes(id);


--
-- Name: lots lots_article_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lots
    ADD CONSTRAINT lots_article_id_fkey FOREIGN KEY (article_id) REFERENCES public.articles(id);


--
-- Name: mouvements_stock mouvements_stock_article_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mouvements_stock
    ADD CONSTRAINT mouvements_stock_article_id_fkey FOREIGN KEY (article_id) REFERENCES public.articles(id);


--
-- Name: mouvements_stock mouvements_stock_emplacement_dest_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mouvements_stock
    ADD CONSTRAINT mouvements_stock_emplacement_dest_id_fkey FOREIGN KEY (emplacement_dest_id) REFERENCES public.emplacements(id);


--
-- Name: mouvements_stock mouvements_stock_emplacement_src_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mouvements_stock
    ADD CONSTRAINT mouvements_stock_emplacement_src_id_fkey FOREIGN KEY (emplacement_src_id) REFERENCES public.emplacements(id);


--
-- Name: mouvements_stock mouvements_stock_lot_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mouvements_stock
    ADD CONSTRAINT mouvements_stock_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES public.lots(id);


--
-- Name: mouvements_stock mouvements_stock_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mouvements_stock
    ADD CONSTRAINT mouvements_stock_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.utilisateurs(id);


--
-- Name: sites sites_societe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_societe_id_fkey FOREIGN KEY (societe_id) REFERENCES public.societes(id) ON DELETE CASCADE;


--
-- Name: stock_quant stock_quant_article_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_quant
    ADD CONSTRAINT stock_quant_article_id_fkey FOREIGN KEY (article_id) REFERENCES public.articles(id);


--
-- Name: stock_quant stock_quant_emplacement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_quant
    ADD CONSTRAINT stock_quant_emplacement_id_fkey FOREIGN KEY (emplacement_id) REFERENCES public.emplacements(id);


--
-- Name: stock_quant stock_quant_lot_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_quant
    ADD CONSTRAINT stock_quant_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES public.lots(id);


--
-- Name: taxes taxes_societe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.taxes
    ADD CONSTRAINT taxes_societe_id_fkey FOREIGN KEY (societe_id) REFERENCES public.societes(id);


--
-- Name: tiers tiers_societe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tiers
    ADD CONSTRAINT tiers_societe_id_fkey FOREIGN KEY (societe_id) REFERENCES public.societes(id);


--
-- Name: unites unites_societe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.unites
    ADD CONSTRAINT unites_societe_id_fkey FOREIGN KEY (societe_id) REFERENCES public.societes(id);


--
-- Name: user_roles user_roles_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.utilisateurs(id);


--
-- Name: user_roles user_roles_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.utilisateurs(id) ON DELETE CASCADE;


--
-- Name: utilisateurs utilisateurs_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateurs
    ADD CONSTRAINT utilisateurs_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- PostgreSQL database dump complete
--

