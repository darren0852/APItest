"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

/* ---------- AI particle network background (mouse-reactive) ---------- */
function AiBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const N = 64;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0009,
      vy: (Math.random() - 0.5) * 0.0009,
    }));
    const mouse = { x: -1, y: -1 };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX / window.innerWidth;
      mouse.y = e.clientY / window.innerHeight;
    };
    window.addEventListener("mousemove", onMove);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const px = pts.map((p) => ({ x: p.x * w, y: p.y * h }));
      ctx.lineWidth = 1;
      const R = Math.min(150, w * 0.18);
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = px[i].x - px[j].x;
          const dy = px[i].y - px[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < R) {
            ctx.strokeStyle = "rgba(122,149,255," + (0.16 * (1 - d / R)).toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(px[i].x, px[i].y);
            ctx.lineTo(px[j].x, px[j].y);
            ctx.stroke();
          }
        }
        const mdx = px[i].x - mouse.x * w;
        const mdy = px[i].y - mouse.y * h;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 240) {
          ctx.strokeStyle = "rgba(94,226,255," + (0.35 * (1 - md / 240)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(px[i].x, px[i].y);
          ctx.lineTo(mouse.x * w, mouse.y * h);
          ctx.stroke();
        }
      }
      for (const p of px) {
        ctx.fillStyle = "rgba(139,164,255,.8)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = () => {
      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    if (reduced) {
      draw();
    } else {
      raf = requestAnimationFrame(step);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="lp-bg" aria-hidden="true" />;
}

/* ---------- typewriter ---------- */
function Typewriter({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [txt, setTxt] = useState("");
  const [del, setDel] = useState(false);

  useEffect(() => {
    const word = words[i];
    let t: ReturnType<typeof setTimeout>;
    if (!del && txt === word) {
      t = setTimeout(() => setDel(true), 1700);
    } else if (del && txt === "") {
      setDel(false);
      setI((i + 1) % words.length);
      return;
    } else {
      t = setTimeout(
        () => setTxt(del ? word.slice(0, txt.length - 1) : word.slice(0, txt.length + 1)),
        del ? 38 : 75,
      );
    }
    return () => clearTimeout(t);
  }, [txt, del, i, words]);

  return (
    <span className="lp-type">
      {txt}
      <span className="caret" aria-hidden="true" />
    </span>
  );
}

/* ---------- animated counter ---------- */
function Counter({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          io.disconnect();
          const start = performance.now();
          const dur = 1500;
          const tick = (t: number) => {
            const p = Math.min(1, (t - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(to * eased);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);

  return (
    <span ref={ref}>
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/* ---------- 3D tilt card ---------- */
function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = "perspective(750px) rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 9).toFixed(2) + "deg) translateY(-4px)";
    el.style.setProperty("--mx", ((x + 0.5) * 100).toFixed(1) + "%");
    el.style.setProperty("--my", ((y + 0.5) * 100).toFixed(1) + "%");
  };
  const onLeave = () => {
    const el = ref.current;
    if (el) el.style.transform = "";
  };

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={"lp-tilt " + className}>
      {children}
    </div>
  );
}

/* ---------- live terminal demo ---------- */
function TerminalDemo() {
  const CMD = 'curl https://api.vemixapp.com/v1/chat/completions -H "Authorization: Bearer sk-cust-VEMIX" -d \'{"model":"kimi-k2.6"}\'';
  const OUT = [
    "{",
    '  "model": "kimi-k2.6",',
    '  "choices": [{ "message": { "role": "assistant", "content": "Halo! Saya sedia membantu." }}],',
    '  "usage": { "prompt_tokens": 9, "completion_tokens": 12 }',
    "}",
  ];
  const [typed, setTyped] = useState(0);
  const [outN, setOutN] = useState(0);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    if (typed < CMD.length) {
      t = setTimeout(() => setTyped(typed + 1), 26);
    } else if (outN < OUT.length) {
      t = setTimeout(() => setOutN(outN + 1), 170);
    } else {
      t = setTimeout(() => {
        setTyped(0);
        setOutN(0);
      }, 4200);
    }
    return () => clearTimeout(t);
  }, [typed, outN, CMD.length, OUT.length]);

  return (
    <div className="lp-term">
      <div className="lp-term-bar">
        <span className="lp-dot" style={{ background: "#ff5f57" }} />
        <span className="lp-dot" style={{ background: "#febc2e" }} />
        <span className="lp-dot" style={{ background: "#28c840" }} />
        <span className="lp-term-title">POST /v1/chat/completions</span>
      </div>
      <pre className="lp-term-body">
        <span className="lp-prompt">$ </span>
        {CMD.slice(0, typed)}
        {typed < CMD.length && <span className="caret" aria-hidden="true" />}
        {"\n"}
        {OUT.slice(0, outN).map((l, idx) => (
          <span key={idx} className="lp-out">
            {"  "}
            {l}
            {"\n"}
          </span>
        ))}
        {outN >= OUT.length && <span className="lp-out-ok">200 OK · stream ready</span>}
      </pre>
    </div>
  );
}

/* ---------- data ---------- */
const PROTOCOLS = ["OpenAI Chat Completions", "Anthropic Messages", "OpenAI Responses"];
const GROUPS = [
  { name: "Kimi", by: "月之暗面", icon: "◆", desc: "K2.6 / K2.7 Code / K3 系列，代码与长文本能力顶尖。" },
  { name: "智谱 GLM", by: "Zhipu AI", icon: "◇", desc: "GLM-5.x 系列，高性价比主力，中文能力优秀。" },
  { name: "MiniMax", by: "M 系", icon: "◈", desc: "M3 系列，多模态与高速响应。" },
  { name: "DeepSeek", by: "V4 系", icon: "❖", desc: "V4 系列，推理能力业界领先。" },
];
const FEATURES = [
  { icon: "⌘", title: "多协议统一网关", desc: "OpenAI 与 Anthropic 两套 SDK 直接无缝对接，只改一个 Base URL，代码零改动。" },
  { icon: "◎", title: "按 Token 精确计费", desc: "输入/输出/缓存读写分列计价，Portal 内实时可查，每一分钱都有账本可审计。" },
  { icon: "MYR", title: "MYR 本币结算", desc: "支持本地网银与电子钱包充值，无需外币信用卡，余额账单全站林吉特。" },
  { icon: "▲", title: "峰谷动态定价", desc: "像 Grab 的 surge pricing 一样透明：深夜谷价全场最低，API 实时公开倍数曲线。" },
  { icon: "⌥", title: "独立 Key 管理", desc: "每个 Key 单独设限额、速率、并发、过期时间，团队协作安全可控。" },
  { icon: "✦", title: "本地化团队", desc: "马来西亚团队运营，中文/英文/马来语支持，WhatsApp 直接找到真人。" },
];
const STEPS = [
  { n: "01", title: "注册 Portal 账户", desc: "邮箱一分钟开通，无需信用卡。" },
  { n: "02", title: "充值或订阅套餐", desc: "本地银行转账 / 电子钱包，秒到账。" },
  { n: "03", title: "创建 Key 即刻调用", desc: "换一个 Base URL，你现有的代码马上跑起来。" },
];
const MARQUEE = [
  "kimi-k2.6", "kimi-k2.7-code", "kimi-k3", "kimi-k3.1-pro", "glm-5.2", "glm-5.3", "glm-5.3-flash",
  "MiniMax-M3", "MiniMax-M3.1-Flash", "deepseek-v4-pro", "deepseek-v4-flash", "deepseek-v4.1-flash",
];

export default function Home() {
  useEffect(() => {
    const els = document.querySelectorAll(".lp-reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="lp-root">
      <AiBackground />
      <div className="lp-glow" style={{ width: 480, height: 480, top: -120, left: "8%", background: "#2b3bd6" }} />
      <div className="lp-glow" style={{ width: 420, height: 420, top: "34%", right: "-6%", background: "#7a3bd6", animationDelay: "-4s" }} />
      <div className="lp-glow" style={{ width: 380, height: 380, bottom: "6%", left: "30%", background: "#0e7fb0", animationDelay: "-8s" }} />

      <header className="lp-nav lp-glass">
        <Link href="/" className="lp-logo">
          <span className="lp-mark">V</span>
          <span>Vemix</span>
        </Link>
        <nav className="lp-links">
          <Link href="/models">模型广场</Link>
          <Link href="/docs">接口文档</Link>
          <Link href="/plans">套餐</Link>
          <Link href="/login" className="lp-login">登录</Link>
          <Link href="/register" className="lp-btn lp-btn-primary lp-cta-sm">注册 Portal</Link>
        </nav>
      </header>

      <main style={{ position: "relative", zIndex: 1 }}>
        {/* HERO */}
        <section className="lp-hero">
          <span className="lp-badge">
            <span className="lp-badge-dot" />
            马来西亚本土 AI API 中转站 · 现已开放注册
          </span>
          <h1 className="lp-h1">
            一个 API Key
            <br />
            接入所有主流 <span className="lp-grad-text">大模型</span>
          </h1>
          <p className="lp-sub">
            兼容 <Typewriter words={["OpenAI SDK", "Anthropic SDK", "Claude Code", "Cursor", "你的任何代码"]} />
            ，一个 Base URL 全部搞定，MYR 按量计费，本地真人支持。
          </p>
          <div className="lp-cta-row">
            <Link href="/register" className="lp-btn lp-btn-primary">免费注册开始使用 →</Link>
            <Link href="/login" className="lp-btn lp-btn-ghost">登录 Portal</Link>
          </div>
          <div className="lp-stats">
            <div className="lp-stat"><b><Counter to={15} suffix="+" /></b><span>模型在售</span></div>
            <div className="lp-stat"><b><Counter to={3} /></b><span>标准 API 端点</span></div>
            <div className="lp-stat"><b>MYR</b><span>全站计价</span></div>
            <div className="lp-stat"><b><Counter to={99.9} decimals={1} suffix="%" /></b><span>可用性目标</span></div>
          </div>
          <div className="lp-reveal" style={{ marginTop: 44, maxWidth: 620, margin: "44px auto 0" }}>
            <TerminalDemo />
          </div>
        </section>

        {/* MARQUEE */}
        <section className="lp-marquee" aria-label="可用模型">
          <div className="lp-marquee-track">
            {[...MARQUEE, ...MARQUEE].map((m, i) => (
              <span key={i} className="lp-chip">{m}</span>
            ))}
          </div>
        </section>

        {/* GROUPS */}
        <section className="lp-section">
          <h2 className="lp-h2 lp-reveal">四大模型家族</h2>
          <p className="lp-sub2 lp-reveal">按分组订阅，价格公开透明，持续上新</p>
          <div className="lp-grid4">
            {GROUPS.map((g) => (
              <div key={g.name} className="lp-reveal">
                <TiltCard className="lp-card">
                  <div className="lp-card-icon">{g.icon}</div>
                  <div className="lp-card-title">{g.name}</div>
                  <div className="lp-card-by">{g.by}</div>
                  <p className="lp-card-desc">{g.desc}</p>
                </TiltCard>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section className="lp-section">
          <h2 className="lp-h2 lp-reveal">为什么选择 Vemix</h2>
          <div className="lp-grid3">
            {FEATURES.map((f) => (
              <div key={f.title} className="lp-reveal">
                <TiltCard className="lp-card">
                  <div className="lp-card-icon">{f.icon}</div>
                  <div className="lp-card-title">{f.title}</div>
                  <p className="lp-card-desc">{f.desc}</p>
                </TiltCard>
              </div>
            ))}
          </div>
        </section>

        {/* STEPS */}
        <section className="lp-section">
          <h2 className="lp-h2 lp-reveal">三步开始使用</h2>
          <div className="lp-grid3">
            {STEPS.map((s: { n: string; title: string; desc: string }) => (
              <div key={s.n} className="lp-reveal">
                <TiltCard className="lp-card">
                  <div className="lp-step-n">{s.n}</div>
                  <div className="lp-card-title">{s.title}</div>
                  <p className="lp-card-desc">{s.desc}</p>
                </TiltCard>
              </div>
            ))}
          </div>
        </section>

        {/* 关于我们 */}
        <section className="lp-section">
          <div className="lp-reveal">
            <TiltCard className="lp-about">
              <div className="lp-badge"><span className="lp-badge-dot" />关于我们</div>
              <h2 className="lp-h2" style={{ textAlign: "left", marginTop: 14 }}>Vemix — 马来西亚本土 AI 服务商</h2>
              <p className="lp-sub2" style={{ textAlign: "left", maxWidth: 720 }}>
                Vemix 在马来西亚运营 AI API 中转站，把主流大模型以标准协议、透明价格交给开发者和企业。
                我们提供本币计价、本地支付方式与中文/马来语客户支持，帮助企业把 AI 能力快速接入产品。
              </p>
              <div className="lp-grid3" style={{ marginTop: 18 }}>
                <div className="lp-info"><div className="lp-info-k">服务时间</div><div className="lp-info-v">周一至周六 · 10:00 – 22:00 (MYT)</div></div>
                <div className="lp-info"><div className="lp-info-k">联系邮箱</div><div className="lp-info-v">support@vemixapp.com</div></div>
                <div className="lp-info"><div className="lp-info-k">所在地</div><div className="lp-info-v">马来西亚</div></div>
              </div>
            </TiltCard>
          </div>
        </section>

        {/* CTA */}
        <section className="lp-section" style={{ paddingBottom: 80 }}>
          <div className="lp-reveal">
            <div className="lp-final">
              <h2>准备好接入了吗？</h2>
              <p className="lp-sub2" style={{ color: "rgba(255,255,255,.85)", marginTop: 10 }}>注册即送体验额度，几分钟内发出你的第一个请求。</p>
              <Link href="/register" className="lp-btn lp-btn-invert">立即免费注册</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-footer-in">
          <span>© 2026 Vemix · Malaysia</span>
          <Link href="/docs">接口文档</Link>
          <Link href="/models">模型广场</Link>
          <Link href="/login">Portal 登录</Link>
          <span className="lp-footer-right">Base URL: https://api.vemixapp.com</span>
        </div>
      </footer>
    </div>
  );
}
