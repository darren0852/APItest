"""Pricing management with versioning per the architecture doc."""
from database import Base, SessionLocal
from sqlalchemy import Column, ForeignKey, Integer, String, Numeric, DateTime, Text
from datetime import datetime, timezone, timedelta
import hashlib
import json

class ProviderPrice(Base):
    """Upstream cost price per model, versioned."""
    __tablename__ = "provider_prices"
    id = Column(Integer, primary_key=True, index=True)
    model = Column(String, nullable=False, index=True)
    input_cost_per_token = Column(Numeric(18, 10), nullable=False)
    output_cost_per_token = Column(Numeric(18, 10), nullable=False)
    cache_write_cost_per_token = Column(Numeric(18, 10), nullable=False, default=0)
    cache_read_cost_per_token = Column(Numeric(18, 10), nullable=False, default=0)
    currency = Column(String(3), default="CNY")
    version = Column(Integer, default=1)
    effective_from = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    is_current = Column(Integer, default=1)
    updated_by = Column(Integer, nullable=True)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class CustomerPrice(Base):
    """Customer sell price per model, versioned."""
    __tablename__ = "customer_prices"
    id = Column(Integer, primary_key=True, index=True)
    model = Column(String, nullable=False, index=True)
    input_sell_per_token = Column(Numeric(18, 10), nullable=False)
    output_sell_per_token = Column(Numeric(18, 10), nullable=False)
    cache_write_sell_per_token = Column(Numeric(18, 10), nullable=False, default=0)
    cache_read_sell_per_token = Column(Numeric(18, 10), nullable=False, default=0)
    group_name = Column(String, nullable=True, index=True)
    currency = Column(String(3), default="MYR")
    version = Column(Integer, default=1)
    effective_from = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    is_current = Column(Integer, default=1)
    updated_by = Column(Integer, nullable=True)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class ModelGroup(Base):
    """Admin-defined model grouping for keys, pricing, and model plaza."""
    __tablename__ = "model_groups"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)
    sort_order = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class ModelMultiplier(Base):
    """Admin override curve: when a row exists it is used exactly for future daily generation."""
    __tablename__ = "model_multipliers"
    id = Column(Integer, primary_key=True, index=True)
    model = Column(String, unique=True, nullable=False, index=True)
    hourly_multipliers = Column(Text, nullable=False)
    version = Column(Integer, default=1)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class DailyMultiplier(Base):
    """One billing multiplier curve per model + Malaysia/Singapore date."""
    __tablename__ = "daily_multipliers"
    id = Column(Integer, primary_key=True, index=True)
    model = Column(String, nullable=False, index=True)
    business_date = Column(String(10), nullable=False, index=True)
    hourly_multipliers = Column(Text, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

DEFAULT_HOURLY_MULTIPLIERS = [
    1.00, 1.00, 1.00, 1.00, 1.00, 1.00,
    1.05, 1.10, 1.15, 1.18, 1.20, 1.22,
    1.25, 1.22, 1.18, 1.20, 1.22, 1.25,
    1.28, 1.32, 1.28, 1.22, 1.15, 1.08,
]

def parse_hourly_multipliers(raw: str | None) -> list[float]:
    try:
        result = [float(item) for item in json.loads(raw or "[]")]
    except Exception:
        result = []
    if len(result) != 24:
        result = DEFAULT_HOURLY_MULTIPLIERS[:]
    return [round(value, 4) for value in result]


MULTIPLIER_TIERS = {
    # Repricing v2 (2026-12-02).
    # sell_price(MYR) = provider_cost(CNY) * 0.75 * hourly_multiplier.
    # Valley hours (03:00-05:00 MYT) stay at valley_floor exactly.
    # Peak hours (20:00-22:00 MYT) are capped at peak_cap.
    # flash    : cheap models, low absolute token cost, small peak premium allowed.
    # standard : heavy-use resell models (deepseek-v4-pro, glm-5.x, kimi-k2.6/2.7).
    # premium  : kimi-k3 family (very expensive upstream).
    # ultra    : kimi-k3.1-pro-highspeed (2x cost of pro, latency-sensitive users).
    "flash": {
        "valley_floor": 1.18,
        "peak_cap": 1.80,
        "base": [1.55, 1.45, 1.35, 1.18, 1.18, 1.18,
                 1.20, 1.26, 1.32, 1.36, 1.39, 1.41,
                 1.42, 1.40, 1.41, 1.43, 1.45, 1.47,
                 1.50, 1.55, 1.72, 1.78, 1.72, 1.62],
    },
    "standard": {
        "valley_floor": 1.12,
        "peak_cap": 1.70,
        "base": [1.42, 1.32, 1.24, 1.12, 1.12, 1.12,
                 1.15, 1.20, 1.25, 1.29, 1.31, 1.33,
                 1.34, 1.32, 1.33, 1.35, 1.37, 1.39,
                 1.42, 1.47, 1.62, 1.68, 1.60, 1.50],
    },
    "premium": {
        "valley_floor": 1.12,
        "peak_cap": 1.64,
        "base": [1.40, 1.30, 1.22, 1.12, 1.12, 1.12,
                 1.15, 1.20, 1.25, 1.28, 1.30, 1.32,
                 1.33, 1.31, 1.32, 1.34, 1.36, 1.38,
                 1.40, 1.45, 1.56, 1.62, 1.56, 1.47],
    },
    "ultra": {
        "valley_floor": 1.12,
        "peak_cap": 1.53,
        "base": [1.36, 1.27, 1.20, 1.12, 1.12, 1.12,
                 1.14, 1.18, 1.22, 1.25, 1.27, 1.28,
                 1.29, 1.28, 1.29, 1.30, 1.32, 1.34,
                 1.36, 1.40, 1.46, 1.53, 1.46, 1.40],
    },
}

_FLASH_MODEL_NAMES = {
    "deepseek-v4-flash",
    "deepseek-v4-flash:0731",
    "deepseek-v4.1-flash",
    "glm-5.3-flash",
    "MiniMax-M3.1-Flash",
}


def get_multiplier_tier(model: str) -> str:
    key = (model or "").strip()
    lowered = key.lower()
    if lowered.startswith("kimi-k3.1-pro-highspeed"):
        return "ultra"
    if lowered.startswith("kimi-k3"):
        return "premium"
    if key in _FLASH_MODEL_NAMES:
        return "flash"
    return "standard"


def _admin_multiplier_template(db, model: str) -> list[float] | None:
    """Admin-set model_multipliers row, if any, wins over the auto tier curve."""
    row = db.query(ModelMultiplier).filter(ModelMultiplier.model == model).first()
    if row is None:
        return None
    return parse_hourly_multipliers(row.hourly_multipliers)


def local_business_date() -> str:
    return datetime.now(timezone(timedelta(hours=8))).date().isoformat()


def _stable_ratio(seed: str) -> float:
    digest = hashlib.sha256(seed.encode("utf-8")).hexdigest()
    return int(digest[:16], 16) / float(0xFFFFFFFFFFFFFFFF)

class Provider(Base):
    """Upstream model provider registry."""
    __tablename__ = "providers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    api_base_url = Column(String, nullable=True)
    status = Column(String, default="active")  # active / disabled
    priority = Column(Integer, default=1)
    key_status = Column(String, default="unknown")  # unknown / healthy / error
    last_error = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class Supplier(Base):
    """Supplier account that can own one or more upstream model routes."""
    __tablename__ = "suppliers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)
    status = Column(String, default="active")
    priority = Column(Integer, default=1)
    contact_email = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class SupplierRoute(Base):
    """Encrypted upstream credential and endpoint for one platform model."""
    __tablename__ = "supplier_routes"
    id = Column(Integer, primary_key=True, index=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=False, index=True)
    model_name = Column(String, unique=True, nullable=False, index=True)
    upstream_model = Column(String, nullable=False)
    endpoint_url = Column(String, nullable=False)
    protocol = Column(String, default="openai")  # openai / anthropic
    api_key_encrypted = Column(Text, nullable=False)
    api_key_last4 = Column(String(4), nullable=False)
    status = Column(String, default="active")
    priority = Column(Integer, default=1)
    key_status = Column(String, default="unknown")
    last_error = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class AuditLog(Base):
    """Immutable audit trail for admin actions."""
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    admin_id = Column(Integer, nullable=False, index=True)
    action = Column(String, nullable=False, index=True)
    target_type = Column(String, nullable=True)
    target_id = Column(String, nullable=True)
    detail = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
def generate_auto_hourly_multipliers(model: str, business_date: str, template: list[float] | None = None) -> list[float]:
    """Auto peak/valley curve for one model-day.

    - template (admin model_multipliers row) is respected exactly, no jitter.
    - otherwise a tier curve plus tiny deterministic jitter (max +/-0.04 combined),
      clamped into [tier valley_floor, tier peak_cap].
    """
    if template is not None:
        return template

    tier = MULTIPLIER_TIERS[get_multiplier_tier(model)]
    floor = tier["valley_floor"]
    cap = tier["peak_cap"]
    base = tier["base"]
    day_jitter = (_stable_ratio(f"day:{model}:{business_date}") - 0.5) * 0.04

    values = []
    for hour, base_value in enumerate(base):
        if base_value <= floor + 1e-9:
            value = floor
        else:
            hour_jitter = (_stable_ratio(f"hour:{model}:{business_date}:{hour}") - 0.5) * 0.04
            value = base_value + day_jitter + hour_jitter
        value = min(cap, max(floor, value))
        values.append(round(value, 2))
    return values


def ensure_daily_multiplier(db, model: str, business_date: str | None = None):
    """Return the billable curve for one model-day, generating only when missing.

    Isolation guarantee: an existing daily_multipliers row (including every past
    date, which customers already saw and which already billed usage) is never
    rewritten by the auto rules.
    """
    business_date = business_date or local_business_date()
    separate_db = SessionLocal()
    try:
        row = separate_db.query(DailyMultiplier).filter(
            DailyMultiplier.model == model,
            DailyMultiplier.business_date == business_date,
        ).first()
        if row is None:
            template = _admin_multiplier_template(separate_db, model)
            curve = generate_auto_hourly_multipliers(model, business_date, template)
            row = DailyMultiplier(
                model=model,
                business_date=business_date,
                hourly_multipliers=json.dumps(curve),
            )
            separate_db.add(row)
            separate_db.commit()
        return parse_hourly_multipliers(row.hourly_multipliers)
    finally:
        separate_db.close()


def get_billable_curve(db, model: str, business_date: str | None = None) -> list[float]:
    """Effective curve for display: today daily row -> admin template -> tier auto."""
    business_date = business_date or local_business_date()
    row = db.query(DailyMultiplier).filter(
        DailyMultiplier.model == model,
        DailyMultiplier.business_date == business_date,
    ).first()
    if row is not None:
        return parse_hourly_multipliers(row.hourly_multipliers)
    template = _admin_multiplier_template(db, model)
    if template is not None:
        return template
    return generate_auto_hourly_multipliers(model, business_date)


def ensure_daily_multipliers_for_days(db, days: int = 7):
    base_date = datetime.now(timezone(timedelta(hours=8))).date()
    models = [row.model for row in db.query(CustomerPrice).filter(CustomerPrice.is_current == 1).all()]
    for day_offset in range(days + 1):
        business_date = (base_date + timedelta(days=day_offset)).isoformat()
        for model in models:
            ensure_daily_multiplier(db, model, business_date)
    db.commit()
