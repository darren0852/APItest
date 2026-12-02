"""Pytest configuration: dedicated test database + app startup."""
import os, sys

os.environ["DB_NAME"] = "apiplatform_test"
os.environ["DB_USER"] = "apidev"
os.environ["DB_PASS"] = "apidev123"
os.environ["DB_HOST"] = "localhost"
os.environ["DB_PORT"] = "5432"
os.environ["DATABASE_URL"] = "postgresql://apidev:apidev123@localhost:5432/apiplatform_test"
os.environ["ENABLE_INTERNAL_MOCK"] = "true"
os.environ["JWT_SECRET"] = "test-only-jwt-secret"
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "apps", "api"))

import pytest

@pytest.fixture(scope="session", autouse=True)
def _setup_test_db():
    from database import init_db
    init_db()
    import main
    main.seed_plans()
    main.seed_model_prices()
    main.seed_internal_supplier()
    # Test DB is persistent: force-refresh sell prices from the seed so tests
    # always verify the current pricing version (production rows are migrated
    # explicitly and are NOT overwritten by the seed).
    from decimal import Decimal
    from database import SessionLocal
    from pricing import CustomerPrice
    db = SessionLocal()
    try:
        for _model, _group, i, o, cw, cr in main.MODEL_PRICE_SEED:
            row = db.query(CustomerPrice).filter(CustomerPrice.model == _model, CustomerPrice.is_current == 1).first()
            if row:
                row.input_sell_per_token = Decimal(str(i))
                row.output_sell_per_token = Decimal(str(o))
                row.cache_write_sell_per_token = Decimal(str(cw))
                row.cache_read_sell_per_token = Decimal(str(cr))
        db.commit()
    finally:
        db.close()



