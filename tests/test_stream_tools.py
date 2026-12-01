"""Offline verification: streaming tool_calls must survive Anthropic + Responses conversion."""
import sys, os, json, time, threading
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "apps", "api"))
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from main import app
from fastapi.testclient import TestClient
from database import SessionLocal
from pricing import SupplierRoute, CustomerPrice, ProviderPrice
from supplier_crypto import encrypt_secret

client = TestClient(app)

TOOL_CHUNKS = [
    {"id": "c1", "object": "chat.completion.chunk", "choices": [{"index": 0, "delta": {"role": "assistant", "content": ""}, "finish_reason": None}]},
    {"id": "c1", "object": "chat.completion.chunk", "choices": [{"index": 0, "delta": {"role": "assistant", "tool_calls": [{"index": 0, "id": "call_abc", "type": "function", "function": {"name": "run_shell", "arguments": "{\"command\":"}}]}, "finish_reason": None}]},
    {"id": "c1", "object": "chat.completion.chunk", "choices": [{"index": 0, "delta": {"role": "assistant", "tool_calls": [{"index": 0, "function": {"arguments": "\"ls\"}"}}]}, "finish_reason": None}]},
    {"id": "c1", "object": "chat.completion.chunk", "choices": [{"index": 0, "delta": {}, "finish_reason": "tool_calls"}], "usage": {"prompt_tokens": 10, "completion_tokens": 5}},
]

class FakeUpstream(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        length = int(self.headers.get("content-length", 0))
        self.rfile.read(length)
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.end_headers()
        for c in TOOL_CHUNKS:
            self.wfile.write(f"data: {json.dumps(c)}\n\n".encode())
        self.wfile.write(b"data: [DONE]\n\n")

def _start_server():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), FakeUpstream)
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv

def _make_route():
    srv = _start_server()
    db = SessionLocal()
    sup = db.query(SupplierRoute).first()
    route = SupplierRoute(
        supplier_id=sup.supplier_id if sup else 1,
        model_name=f"fake-tools-{int(time.time()*1000)}",
        upstream_model="fake-tools",
        endpoint_url=f"http://127.0.0.1:{srv.server_address[1]}/v1",
        protocol="openai",
        api_key_encrypted=encrypt_secret("upstream-secret"),
        api_key_last4="cret",
        status="active",
        priority=1,
    )
    db.add(route)
    db.add(CustomerPrice(model=route.model_name, input_sell_per_token=1, output_sell_per_token=2,
                         cache_write_sell_per_token=0, cache_read_sell_per_token=0.2,
                         group_name="Kimi", currency="MYR", version=1, is_current=1))
    db.add(ProviderPrice(model=route.model_name, input_cost_per_token=0.5, output_cost_per_token=1,
                         cache_write_cost_per_token=0, cache_read_cost_per_token=0.1,
                         currency="CNY", version=1, is_current=1))
    db.commit(); db.refresh(route)
    db.close()
    return srv, route.model_name

def _new_key(model_name):
    email = f"toolcast_{int(time.time()*1000000)}@test.com"
    r = client.post("/auth/register", json={"email": email, "password": "securepass123"})
    token = r.json()["token"]
    client.post("/billing/topups", json={"amount": 100.0}, headers={"Authorization": f"Bearer {token}"})
    kr = client.post("/me/api-keys", json={"name": "t", "group_name": "Kimi"}, headers={"Authorization": f"Bearer {token}"})
    return kr.json()["key"]

def test_anthropic_stream_emits_tool_use():
    srv, model_name = _make_route()
    try:
        key = _new_key(model_name)
        body = {"model": model_name, "stream": True,
                "messages": [{"role": "user", "content": "use the tool"}],
                "tools": [{"type": "function", "function": {"name": "run_shell", "parameters": {"type": "object", "properties": {"command": {"type": "string"}}}}}]}

        with client.stream("POST", "/v1/messages", json=body, headers={"x-api-key": key, "anthropic-version": "2023-06-01"}) as resp:
            assert resp.status_code == 200, resp.read()[:400]
            content = b"".join(resp.iter_raw())
        text = content.decode()
        assert '"type": "tool_use"' in text or '"type":"tool_use"' in text, f"no tool_use in anthropic stream:\n{text[:800]}"
        assert "run_shell" in text
        assert "input_json_delta" in text
        assert '"stop_reason": "tool_use"' in text.replace('"stop_reason":"tool_use"', '"stop_reason": "tool_use"')
    finally:
        srv.shutdown()

def test_responses_stream_emits_function_call():
    srv, model_name = _make_route()
    try:
        key = _new_key(model_name)
        body = {"model": model_name, "stream": True,
                "input": [{"type": "message", "role": "user", "content": [{"type": "input_text", "text": "use the tool"}]}],
                "tools": [{"type": "function", "name": "run_shell", "parameters": {"type": "object", "properties": {"command": {"type": "string"}}}}]}
        with client.stream("POST", "/v1/responses", json=body, headers={"Authorization": f"Bearer {key}"}) as resp:
            assert resp.status_code == 200, resp.read()[:400]
            content = b"".join(resp.iter_raw())
        text = content.decode()
        assert '"function_call"' in text, f"no function_call in responses stream:\n{text[:800]}"
        assert "function_call_arguments.delta" in text
        assert "function_call_arguments.done" in text
        assert 'ls' in text
        assert '"response.completed"' in text
    finally:
        srv.shutdown()
