"""Repricing v2: tier-based auto peak/valley rules + past-curve isolation."""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "apps", "api"))

from pricing import (
    MULTIPLIER_TIERS,
    DailyMultiplier,
    ModelMultiplier,
    ensure_daily_multiplier,
    generate_auto_hourly_multipliers,
    get_multiplier_tier,
)

ALL_MODELS = [
    "deepseek-v4-flash", "deepseek-v4-flash:0731", "deepseek-v4.1-flash",
    "deepseek-v4-pro", "deepseek-v4-pro:0813",
    "glm-5.2", "glm-5.3", "glm-5.3-flash",
    "kimi-k2.6", "kimi-k2.7-code",
    "kimi-k3", "kimi-k3.1-pro", "kimi-k3.1-pro-highspeed",
    "MiniMax-M3", "MiniMax-M3.1-Flash",
]

EXPECTED_TIERS = {
    "deepseek-v4-flash": "flash", "deepseek-v4-flash:0731": "flash", "deepseek-v4.1-flash": "flash",
    "glm-5.3-flash": "flash", "MiniMax-M3.1-Flash": "flash",
    "deepseek-v4-pro": "standard", "deepseek-v4-pro:0813": "standard",
    "glm-5.2": "standard", "glm-5.3": "standard",
    "kimi-k2.6": "standard", "kimi-k2.7-code": "standard", "MiniMax-M3": "standard",
    "kimi-k3": "premium", "kimi-k3.1-pro": "premium",
    "kimi-k3.1-pro-highspeed": "ultra",
}


def test_tier_mapping_v2():
    for model, tier in EXPECTED_TIERS.items():
        assert get_multiplier_tier(model) == tier


def test_curves_within_tier_bounds_and_deterministic():
    for model in ALL_MODELS:
        tier = MULTIPLIER_TIERS[get_multiplier_tier(model)]
        curve_a = generate_auto_hourly_multipliers(model, "2026-12-02")
        curve_b = generate_auto_hourly_multipliers(model, "2026-12-02")
        assert curve_a == curve_b  # deterministic per model-day
        assert len(curve_a) == 24
        assert min(curve_a) >= tier["valley_floor"] - 1e-9
        assert max(curve_a) <= tier["peak_cap"] + 1e-9
        # valley hours 03:00-05:00 MYT locked to the tier floor
        assert curve_a[3] == curve_a[4] == curve_a[5] == tier["valley_floor"]


def test_peak_caps_v2_levels():
    caps = {"flash": 1.80, "standard": 1.70, "premium": 1.64, "ultra": 1.53}
    floors = {"flash": 1.18, "standard": 1.12, "premium": 1.12, "ultra": 1.12}
    for model in ALL_MODELS:
        tier = get_multiplier_tier(model)
        curve = generate_auto_hourly_multipliers(model, "2026-12-02")
        day_curve = curve[9:20]  # 09:00-19:00 MYT active window
        assert max(curve) <= caps[tier]
        assert min(day_curve) >= floors[tier]
        assert min(day_curve) <= 1.45  # daytime stays affordable for heavy users


def test_existing_daily_row_is_never_rewritten():
    """Past/customer-visible curves stay frozen: existing daily rows win over rules."""
    model, stale_date = "kimi-k2.6", "2026-11-30"
    stale_curve = [1.99] * 24  # an old-rule curve
    from database import SessionLocal
    db = SessionLocal()
    try:
        db.query(DailyMultiplier).filter(DailyMultiplier.model == model, DailyMultiplier.business_date == stale_date).delete()
        db.add(DailyMultiplier(model=model, business_date=stale_date, hourly_multipliers=json.dumps(stale_curve)))
        db.commit()
    finally:
        db.close()
    assert ensure_daily_multiplier(None, model, stale_date) == stale_curve


def test_admin_template_overrides_auto_curve():
    model, template = "glm-5.3", [1.05] * 24
    future_date = "2099-01-01"
    from database import SessionLocal
    db = SessionLocal()
    try:
        db.query(ModelMultiplier).filter(ModelMultiplier.model == model).delete()
        db.query(DailyMultiplier).filter(DailyMultiplier.model == model, DailyMultiplier.business_date == future_date).delete()
        db.add(ModelMultiplier(model=model, hourly_multipliers=json.dumps(template)))
        db.commit()
    finally:
        db.close()
    try:
        assert ensure_daily_multiplier(None, model, future_date) == template
    finally:
        db = SessionLocal()
        try:
            db.query(ModelMultiplier).filter(ModelMultiplier.model == model).delete()
            db.query(DailyMultiplier).filter(DailyMultiplier.model == model, DailyMultiplier.business_date == future_date).delete()
            db.commit()
        finally:
            db.close()
