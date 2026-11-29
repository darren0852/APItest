--
-- PostgreSQL database dump
-- Generated from Supabase production (postgres.pzvdowhfbwuoigfvbbog)
-- PostgreSQL 17.12 on aarch64-unknown-linux-gnu
--
CREATE TABLE public.api_keys (
    id integer DEFAULT nextval('api_keys_id_seq'::regclass) NOT NULL,
    user_id integer NOT NULL,
    key_hash character varying NOT NULL,
    prefix character varying NOT NULL,
    name character varying,
    status character varying,
    group_name character varying,
    quota_limit numeric,
    rate_limit integer,
    expires_at timestamp with time zone,
    created_at timestamp with time zone,
    revoked_at timestamp with time zone,
    raw_key character varying,
    concurrency_limit integer DEFAULT 5 NOT NULL
);

CREATE SEQUENCE public.api_keys_id_seq AS integer
    START WITH 14 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.api_keys_id_seq OWNED BY public.api_keys.id;

CREATE TABLE public.audit_logs (
    id integer DEFAULT nextval('audit_logs_id_seq'::regclass) NOT NULL,
    admin_id integer NOT NULL,
    action character varying NOT NULL,
    target_type character varying,
    target_id character varying,
    detail character varying,
    created_at timestamp with time zone
);

CREATE SEQUENCE public.audit_logs_id_seq AS integer
    START WITH 213 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;

CREATE TABLE public.customer_prices (
    id integer DEFAULT nextval('customer_prices_id_seq'::regclass) NOT NULL,
    model character varying NOT NULL,
    input_sell_per_token numeric NOT NULL,
    output_sell_per_token numeric NOT NULL,
    cache_write_sell_per_token numeric NOT NULL,
    cache_read_sell_per_token numeric NOT NULL,
    group_name character varying,
    currency character varying(3),
    version integer,
    effective_from timestamp with time zone,
    is_current integer,
    updated_by integer,
    updated_at timestamp with time zone
);

CREATE SEQUENCE public.customer_prices_id_seq AS integer
    START WITH 17 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.customer_prices_id_seq OWNED BY public.customer_prices.id;

CREATE TABLE public.daily_multipliers (
    id integer DEFAULT nextval('daily_multipliers_id_seq'::regclass) NOT NULL,
    model character varying NOT NULL,
    business_date character varying(10) NOT NULL,
    hourly_multipliers text NOT NULL,
    updated_at timestamp with time zone
);

CREATE SEQUENCE public.daily_multipliers_id_seq AS integer
    START WITH 153 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.daily_multipliers_id_seq OWNED BY public.daily_multipliers.id;

CREATE TABLE public.entitlements (
    id integer DEFAULT nextval('entitlements_id_seq'::regclass) NOT NULL,
    user_id integer NOT NULL,
    plan_id integer NOT NULL,
    starts_at timestamp with time zone,
    expires_at timestamp with time zone NOT NULL,
    remaining_tokens integer,
    daily_requests_used integer,
    daily_reset_date date,
    status character varying
);

CREATE SEQUENCE public.entitlements_id_seq AS integer
    START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.entitlements_id_seq OWNED BY public.entitlements.id;

CREATE TABLE public.model_groups (
    id integer DEFAULT nextval('model_groups_id_seq'::regclass) NOT NULL,
    name character varying NOT NULL,
    sort_order integer,
    created_at timestamp with time zone
);

CREATE SEQUENCE public.model_groups_id_seq AS integer
    START WITH 4 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.model_groups_id_seq OWNED BY public.model_groups.id;

CREATE TABLE public.model_multipliers (
    id integer DEFAULT nextval('model_multipliers_id_seq'::regclass) NOT NULL,
    model character varying NOT NULL,
    hourly_multipliers text NOT NULL,
    version integer,
    updated_at timestamp with time zone
);

CREATE SEQUENCE public.model_multipliers_id_seq AS integer
    START WITH 15 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.model_multipliers_id_seq OWNED BY public.model_multipliers.id;

CREATE TABLE public.plans (
    id integer DEFAULT nextval('plans_id_seq'::regclass) NOT NULL,
    name character varying NOT NULL,
    price numeric NOT NULL,
    duration_days integer,
    daily_request_limit integer,
    total_token_quota integer,
    model_scope text,
    max_parallel_requests integer,
    rpm_limit integer,
    is_active integer
);

CREATE SEQUENCE public.plans_id_seq AS integer
    START WITH 3 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.plans_id_seq OWNED BY public.plans.id;

CREATE TABLE public.provider_prices (
    id integer DEFAULT nextval('provider_prices_id_seq'::regclass) NOT NULL,
    model character varying NOT NULL,
    input_cost_per_token numeric NOT NULL,
    output_cost_per_token numeric NOT NULL,
    cache_write_cost_per_token numeric NOT NULL,
    cache_read_cost_per_token numeric NOT NULL,
    currency character varying(3),
    version integer,
    effective_from timestamp with time zone,
    is_current integer,
    updated_by integer,
    updated_at timestamp with time zone
);

CREATE SEQUENCE public.provider_prices_id_seq AS integer
    START WITH 15 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.provider_prices_id_seq OWNED BY public.provider_prices.id;

CREATE TABLE public.providers (
    id integer DEFAULT nextval('providers_id_seq'::regclass) NOT NULL,
    name character varying NOT NULL,
    api_base_url character varying,
    status character varying,
    priority integer,
    key_status character varying,
    last_error character varying,
    created_at timestamp with time zone
);

CREATE SEQUENCE public.providers_id_seq AS integer
    START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.providers_id_seq OWNED BY public.providers.id;

CREATE TABLE public.supplier_routes (
    id integer DEFAULT nextval('supplier_routes_id_seq'::regclass) NOT NULL,
    supplier_id integer NOT NULL,
    model_name character varying NOT NULL,
    upstream_model character varying NOT NULL,
    endpoint_url character varying NOT NULL,
    protocol character varying,
    api_key_encrypted text NOT NULL,
    api_key_last4 character varying(4) NOT NULL,
    status character varying,
    priority integer,
    key_status character varying,
    last_error text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone
);

CREATE SEQUENCE public.supplier_routes_id_seq AS integer
    START WITH 5 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.supplier_routes_id_seq OWNED BY public.supplier_routes.id;

CREATE TABLE public.suppliers (
    id integer DEFAULT nextval('suppliers_id_seq'::regclass) NOT NULL,
    name character varying NOT NULL,
    status character varying,
    priority integer,
    contact_email character varying,
    notes text,
    created_at timestamp with time zone
);

CREATE SEQUENCE public.suppliers_id_seq AS integer
    START WITH 3 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.suppliers_id_seq OWNED BY public.suppliers.id;

CREATE TABLE public.usage_records (
    id integer DEFAULT nextval('usage_records_id_seq'::regclass) NOT NULL,
    user_id integer,
    api_key_id integer,
    model character varying NOT NULL,
    input_tokens integer,
    output_tokens integer,
    cache_read_tokens integer,
    cache_write_tokens integer,
    cost numeric,
    created_at timestamp with time zone
);

CREATE SEQUENCE public.usage_records_id_seq AS integer
    START WITH 73 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.usage_records_id_seq OWNED BY public.usage_records.id;

CREATE TABLE public.users (
    id integer DEFAULT nextval('users_id_seq'::regclass) NOT NULL,
    email character varying NOT NULL,
    password_hash character varying NOT NULL,
    status character varying,
    risk_flag boolean,
    admin_note text,
    created_at timestamp with time zone
);

CREATE SEQUENCE public.users_id_seq AS integer
    START WITH 4 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;

CREATE TABLE public.wallet_ledger (
    id integer DEFAULT nextval('wallet_ledger_id_seq'::regclass) NOT NULL,
    user_id integer NOT NULL,
    entry_type character varying NOT NULL,
    amount numeric NOT NULL,
    currency character varying(3),
    balance_after numeric NOT NULL,
    reference_type character varying,
    reference_id character varying,
    idempotency_key character varying,
    created_at timestamp with time zone
);

CREATE SEQUENCE public.wallet_ledger_id_seq AS integer
    START WITH 98 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.wallet_ledger_id_seq OWNED BY public.wallet_ledger.id;

CREATE TABLE public.wallets (
    id integer DEFAULT nextval('wallets_id_seq'::regclass) NOT NULL,
    user_id integer NOT NULL,
    currency character varying(3),
    available_balance numeric,
    reserved_balance numeric,
    version integer
);

CREATE SEQUENCE public.wallets_id_seq AS integer
    START WITH 4 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.wallets_id_seq OWNED BY public.wallets.id;

-- Constraints
ALTER TABLE ONLY public.api_keys
    ADD CONSTRAINT api_keys_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.api_keys
    ADD CONSTRAINT api_keys_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.customer_prices
    ADD CONSTRAINT customer_prices_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.daily_multipliers
    ADD CONSTRAINT daily_multipliers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.entitlements
    ADD CONSTRAINT entitlements_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.entitlements
    ADD CONSTRAINT entitlements_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.entitlements
    ADD CONSTRAINT entitlements_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.model_groups
    ADD CONSTRAINT model_groups_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.model_multipliers
    ADD CONSTRAINT model_multipliers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.plans
    ADD CONSTRAINT plans_name_key UNIQUE (name);

ALTER TABLE ONLY public.plans
    ADD CONSTRAINT plans_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.provider_prices
    ADD CONSTRAINT provider_prices_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.providers
    ADD CONSTRAINT providers_name_key UNIQUE (name);

ALTER TABLE ONLY public.providers
    ADD CONSTRAINT providers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.supplier_routes
    ADD CONSTRAINT supplier_routes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.supplier_routes
    ADD CONSTRAINT supplier_routes_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.usage_records
    ADD CONSTRAINT usage_records_api_key_id_fkey FOREIGN KEY (api_key_id) REFERENCES public.api_keys(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.usage_records
    ADD CONSTRAINT usage_records_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.usage_records
    ADD CONSTRAINT usage_records_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.wallet_ledger
    ADD CONSTRAINT wallet_ledger_idempotency_key_key UNIQUE (idempotency_key);

ALTER TABLE ONLY public.wallet_ledger
    ADD CONSTRAINT wallet_ledger_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.wallet_ledger
    ADD CONSTRAINT wallet_ledger_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE NO ACTION ON DELETE NO ACTION;

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_user_id_key UNIQUE (user_id);

-- Indexes
CREATE INDEX ix_api_keys_id ON public.api_keys USING btree (id);

CREATE UNIQUE INDEX ix_api_keys_key_hash ON public.api_keys USING btree (key_hash);

CREATE INDEX ix_audit_logs_action ON public.audit_logs USING btree (action);

CREATE INDEX ix_audit_logs_admin_id ON public.audit_logs USING btree (admin_id);

CREATE INDEX ix_audit_logs_id ON public.audit_logs USING btree (id);

CREATE INDEX ix_customer_prices_group_name ON public.customer_prices USING btree (group_name);

CREATE INDEX ix_customer_prices_id ON public.customer_prices USING btree (id);

CREATE INDEX ix_customer_prices_model ON public.customer_prices USING btree (model);

CREATE INDEX ix_daily_multipliers_business_date ON public.daily_multipliers USING btree (business_date);

CREATE INDEX ix_daily_multipliers_id ON public.daily_multipliers USING btree (id);

CREATE INDEX ix_daily_multipliers_model ON public.daily_multipliers USING btree (model);

CREATE INDEX ix_entitlements_id ON public.entitlements USING btree (id);

CREATE INDEX ix_entitlements_user_id ON public.entitlements USING btree (user_id);

CREATE INDEX ix_model_groups_id ON public.model_groups USING btree (id);

CREATE UNIQUE INDEX ix_model_groups_name ON public.model_groups USING btree (name);

CREATE INDEX ix_model_multipliers_id ON public.model_multipliers USING btree (id);

CREATE UNIQUE INDEX ix_model_multipliers_model ON public.model_multipliers USING btree (model);

CREATE INDEX ix_plans_id ON public.plans USING btree (id);

CREATE UNIQUE INDEX plans_name_key ON public.plans USING btree (name);

CREATE INDEX ix_provider_prices_id ON public.provider_prices USING btree (id);

CREATE INDEX ix_provider_prices_model ON public.provider_prices USING btree (model);

CREATE INDEX ix_providers_id ON public.providers USING btree (id);

CREATE UNIQUE INDEX providers_name_key ON public.providers USING btree (name);

CREATE INDEX ix_supplier_routes_id ON public.supplier_routes USING btree (id);

CREATE UNIQUE INDEX ix_supplier_routes_model_name ON public.supplier_routes USING btree (model_name);

CREATE INDEX ix_supplier_routes_supplier_id ON public.supplier_routes USING btree (supplier_id);

CREATE INDEX ix_suppliers_id ON public.suppliers USING btree (id);

CREATE UNIQUE INDEX ix_suppliers_name ON public.suppliers USING btree (name);

CREATE INDEX ix_usage_records_id ON public.usage_records USING btree (id);

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);

CREATE INDEX ix_users_id ON public.users USING btree (id);

CREATE INDEX ix_wallet_ledger_id ON public.wallet_ledger USING btree (id);

CREATE UNIQUE INDEX wallet_ledger_idempotency_key_key ON public.wallet_ledger USING btree (idempotency_key);

CREATE INDEX ix_wallets_id ON public.wallets USING btree (id);

CREATE UNIQUE INDEX wallets_user_id_key ON public.wallets USING btree (user_id);

-- PostgreSQL database dump complete
