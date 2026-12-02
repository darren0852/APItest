"""Repricing v3 (supplier 80% of official, no bonus): seed consistency + display."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "apps", "api"))

from fastapi.testclient import TestClient

from database import SessionLocal
from pricing import ProviderPrice, CustomerPrice
from main import MODEL_PRICE_SEED, OFFICIAL_PRICE_SEED, seed_model_prices

SELL_FACTOR = 0.576  # official * 0.8 * 0.6 FX * 1.2 markup
COST_FACTOR = 0.8    # supplier charges 80% of official, credit 1:1

client = TestClient(__import__("main").app)


def test_customer_seed_matches_official_x0576():
    for model, _group, i, o, cw, cr in MODEL_PRICE_SEED:
        off_i, off_o, off_cw, off_cr = OFFICIAL_PRICE_SEED[model]
        assert abs(i - off_i * SELL_FACTOR) < 1e-9, model
        assert abs(o - off_o * SELL_FACTOR) < 1e-9, model
        assert abs(cw - off_cw * SELL_FACTOR) < 1e-9, model
        assert abs(cr - off_cr * SELL_FACTOR) < 1e-9, model


def test_base_markup_over_new_cost_is_1_2():
    for model, _group, i, _o, _cw, _cr in MODEL_PRICE_SEED:
        cost_rm = OFFICIAL_PRICE_SEED[model][0] * COST_FACTOR * 0.6
        assert abs(i / cost_rm - 1.2) < 1e-9, model


def test_seed_creates_provider_costs_at_official_x08():
    model = "MiniMax-M3"
    db = SessionLocal()
    try:
        db.query(ProviderPrice).filter(ProviderPrice.model == model).delete()
        db.query(CustomerPrice).filter(CustomerPrice.model == model).delete()
        db.commit()
    finally:
        db.close()
    seed_model_prices()
    db = SessionLocal()
    try:
        price = db.query(ProviderPrice).filter(ProviderPrice.model == model).first()
        off_i, off_o, off_cw, off_cr = OFFICIAL_PRICE_SEED[model]
        assert abs(float(price.input_cost_per_token) - off_i * COST_FACTOR) < 1e-9
        assert abs(float(price.output_cost_per_token) - off_o * COST_FACTOR) < 1e-9
        assert abs(float(price.cache_write_cost_per_token) - off_cw * COST_FACTOR) < 1e-9
        assert abs(float(price.cache_read_cost_per_token) - off_cr * COST_FACTOR) < 1e-9
    finally:
        db.close()


def test_public_models_official_display_uses_06_fx():
    resp = client.get("/public/models")
    assert resp.status_code == 200
    rows = {row["model"]: row for group in resp.json() for row in group["models"]}
    row = rows["glm-5.2"]
    assert row["official"][:2] == [4.8, 16.8]  # 8*0.6, 28*0.6 (front end shows only in/out)
    assert abs(row["input_sell"] - 4.608) < 1e-9
    assert abs(row["output_sell"] - 16.128) < 1e-9


