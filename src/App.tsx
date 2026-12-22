import { useEffect, useMemo, useRef, useState } from "react";
import { content, type Lang } from "./content";

const img = (name: string) => `img/${name}.jpg`;

function useStoredState<T extends string>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return (localStorage.getItem(key) as T) || initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const t0 = performance.now() + 250;
    const tick = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / 1300));
      setN(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value]);
  return (
    <span className="num">
      {n}
      <i>{suffix}</i>
    </span>
  );
}

export default function App() {
  const [lang, setLang] = useStoredState<Lang>("s24-lang", "en");
  const [theme, setTheme] = useStoredState<"dark" | "light">("s24-theme", "dark");
  const [menu, setMenu] = useState(false);
  const [filter, setFilter] = useState("all");
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [reel, setReel] = useState(false);
  const [reelIdx, setReelIdx] = useState(0);
  const [stuck, setStuck] = useState(false);
  const t = content[lang];

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenItem(null);
        setReel(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useReveal([lang, filter]);

  const items = t.items;
  const shown = filter === "all" ? items : items.filter((i) => i.cat === filter);
  const active = items.find((i) => i.id === openItem);

  // reel stills cycle
  const reelStills = useMemo(() => items.map((i) => i.img), [items]);
  useEffect(() => {
    if (!reel) return;
    const id = window.setInterval(() => setReelIdx((i) => (i + 1) % reelStills.length), 2400);
    return () => window.clearInterval(id);
  }, [reel, reelStills.length]);

  const [form, setForm] = useState({ name: "", email: "", company: "", timeline: "", message: "" });
  const [type, setType] = useState(0);
  const [budget, setBudget] = useState(1);
  const [sent, setSent] = useState<string | null>(null);
  const [err, setErr] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setErr(true);
      return;
    }
    setErr(false);
    setSent(`S24-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 899))}`);
  };

  return (
    <div className="s24">
      <div className="grain" aria-hidden="true" />
      <header className={"top" + (stuck ? " stuck" : "")}>
        <div className="wrap top-in">
          <a className="logo" href="#top">
            <span className="logo-mark">S/24</span>
            <span className="logo-tag">{t.tag}</span>
          </a>
          <nav className={"nav" + (menu ? " open" : "")}>
            {t.nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={() => setMenu(false)}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button className="tbtn" onClick={() => setLang(lang === "en" ? "ar" : "en")} aria-label="Language">
              {lang === "en" ? "ع" : "EN"}
            </button>
            <button
              className="tbtn"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Theme"
            >
              {theme === "dark" ? (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" />
                </svg>
              )}
            </button>
            <a className="btn lime sm" href="#contact">
              {t.cta}
            </a>
            <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu">
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* hero */}
        <section className="hero">
          <div className="hero-media">
            <img src={img("hero-set")} alt="" />
            <span className="hero-media-tag">STAGE A · 24 FPS</span>
          </div>
          <div className="wrap hero-in">
            <p className="eyebrow">
              <span className="blink" />
              {t.hero.eyebrow}
            </p>
            <h1 className="display">
              <span className="ln">
                <span style={{ animationDelay: "0.05s" }}>{t.hero.l1}</span>
              </span>
              <span className="ln">
                <span style={{ animationDelay: "0.16s" }}>{t.hero.l2}</span>
              </span>
              <span className="ln">
                <span className="lime" style={{ animationDelay: "0.27s" }}>
                  {t.hero.l3}
                  <i className="slash">/</i>
                </span>
              </span>
            </h1>
            <p className="lead">{t.hero.lead}</p>
            <div className="hero-actions">
              <button className="btn lime" onClick={() => setReel(true)}>
                <span className="play" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                {t.hero.reel}
              </button>
              <a className="btn ghost" href="#work">
                {t.work.title}
              </a>
            </div>
            <div className="hero-stats">
              {t.hero.stats.map((s, i) => (
                <div className="hstat" key={i} style={{ animationDelay: `${0.5 + i * 0.08}s` }}>
                  <Counter value={s.value} suffix={s.suffix} />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="scroll-cue" aria-hidden="true">
            <span>{t.hero.scroll}</span>
            <i />
          </div>
        </section>

        {/* ticker */}
        <div className="ticker" aria-hidden="true">
          <div className="ticker-in">
            {[...t.ticker, ...t.ticker, ...t.ticker].map((w, i) => (
              <span key={i}>
                {w}
                <b>/</b>
              </span>
            ))}
          </div>
        </div>

        {/* work */}
        <section className="section" id="work">
          <div className="wrap">
            <div className="head rv">
              <div className="head-num">
                <span>{t.work.num}</span>
                <em>{t.work.kicker}</em>
              </div>
              <div>
                <h2 className="h2">{t.work.title}</h2>
                <p className="intro">{t.work.intro}</p>
              </div>
            </div>

            <div className="filters rv">
              {(["all", "commercial", "music", "doc", "brand"] as const).map((c) => (
                <button key={c} className={"fchip" + (filter === c ? " on" : "")} onClick={() => setFilter(c)}>
                  {t.work.filters[c]}
                  <em>{c === "all" ? items.length : items.filter((i) => i.cat === c).length}</em>
                </button>
              ))}
            </div>

            <div className="work-grid">
              {shown.map((it, i) => (
                <button
                  key={it.id}
                  className={"wcard rv" + (i === 0 && filter === "all" ? " wide" : "")}
                  onClick={() => setOpenItem(it.id)}
                  style={{ transitionDelay: `${(i % 3) * 0.06}s` }}
                >
                  <div className="wcard-img">
                    <img src={img(it.img)} alt={it[lang].title} loading="lazy" />
                    <span className="wcard-open">
                      {t.work.open}
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M7 17 17 7M9 7h8v8" />
                      </svg>
                    </span>
                  </div>
                  <div className="wcard-meta">
                    <span className="wcard-client">{it[lang].client}</span>
                    <h3>{it[lang].title}</h3>
                    <span className="wcard-sub">
                      {it[lang].year} · {it[lang].format}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* services */}
        <section className="section services" id="services">
          <div className="wrap">
            <div className="head rv">
              <div className="head-num">
                <span>{t.services.num}</span>
                <em>{t.services.kicker}</em>
              </div>
              <div>
                <h2 className="h2">{t.services.title}</h2>
                <p className="intro">{t.services.intro}</p>
              </div>
            </div>

            <div className="svc-list">
              {t.services.items.map((s, i) => (
                <article className="svc rv" key={s.n} style={{ transitionDelay: `${i * 0.05}s` }}>
                  <span className="svc-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <span className="svc-arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M5 12h13M12 5l7 7-7 7" />
                    </svg>
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* strip */}
        <section className="strip">
          <div className="wrap strip-head rv">
            <em>{t.strip.kicker}</em>
            <h2 className="h2">{t.strip.title}</h2>
            <span className="strip-note">{t.strip.note}</span>
          </div>
          <div className="strip-track">
            {items.concat(items).map((it, i) => (
              <figure className="frame" key={`${it.id}-${i}`}>
                <img src={img(it.img)} alt={it[lang].title} loading="lazy" />
                <figcaption>
                  <b>{it[lang].title}</b>
                  <span>{it[lang].client}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* clients */}
        <section className="clients">
          <div className="wrap">
            <em className="k">{t.clients.kicker}</em>
          </div>
          <div className="clients-marquee">
            <div className="clients-in">
              {[...t.clients.list, ...t.clients.list].map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </div>
          </div>
        </section>

        {/* studio */}
        <section className="section studio" id="studio">
          <div className="wrap">
            <div className="head rv">
              <div className="head-num">
                <span>{t.studio.num}</span>
                <em>{t.studio.kicker}</em>
              </div>
              <div>
                <h2 className="h2">{t.studio.title}</h2>
              </div>
            </div>
            <div className="studio-grid">
              <figure className="studio-media rv">
                <img src={img("s24-space")} alt={t.studio.caption} loading="lazy" />
                <figcaption>{t.studio.caption}</figcaption>
              </figure>
              <div className="studio-copy rv">
                <p>{t.studio.body}</p>
                <div className="facts">
                  {t.studio.facts.map((f) => (
                    <div key={f.v}>
                      <strong>{f.k}</strong>
                      <span>{f.v}</span>
                    </div>
                  ))}
                </div>
                <div className="studio-thumbs">
                  <img src={img("grading")} alt="" loading="lazy" />
                  <img src={img("edit")} alt="" loading="lazy" />
                  <img src={img("camera")} alt="" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* team */}
        <section className="section team" id="team">
          <div className="wrap">
            <div className="head rv">
              <div className="head-num">
                <span>{t.team.num}</span>
                <em>{t.team.kicker}</em>
              </div>
              <div>
                <h2 className="h2">{t.team.title}</h2>
                <p className="intro">{t.team.intro}</p>
              </div>
            </div>
            <div className="team-grid">
              {t.team.members.map((m, i) => (
                <article className="member rv" key={m.img} style={{ transitionDelay: `${i * 0.06}s` }}>
                  <div className="member-img">
                    <img src={img(m.img)} alt={m[lang].name} loading="lazy" />
                  </div>
                  <h3>{m[lang].name}</h3>
                  <span>{m[lang].role}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* contact */}
        <section className="section contact" id="contact">
          <div className="wrap contact-grid">
            <div className="contact-copy">
              <div className="head-num rv">
                <span>{t.contact.num}</span>
                <em>{t.contact.kicker}</em>
              </div>
              <h2 className="h2 rv">{t.contact.title}</h2>
              <p className="intro rv">{t.contact.intro}</p>
              <div className="cmeta rv">
                <div>
                  <em>{lang === "en" ? "Studio" : "الاستوديو"}</em>
                  <span>{t.footer.address}</span>
                </div>
                <div>
                  <em>{lang === "en" ? "Hours" : "المواعيد"}</em>
                  <span>{t.footer.hours}</span>
                </div>
                <div>
                  <em>{lang === "en" ? "New business" : "مشاريع جديدة"}</em>
                  <span>hello@signal24.example</span>
                </div>
              </div>
            </div>

            <div className="form-wrap rv">
              {sent ? (
                <div className="sent">
                  <span className="sent-mark">
                    <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M4 12.5 9.5 18 20 6.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <h3>{t.contact.successTitle}</h3>
                  <p>{t.contact.successBody.replace("{ref}", sent)}</p>
                  <button className="btn ghost" onClick={() => setSent(null)}>
                    {t.contact.another}
                  </button>
                </div>
              ) : (
                <form className="form" onSubmit={submit} noValidate>
                  <div className="row2">
                    <label className="f">
                      <span>{t.contact.name}</span>
                      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </label>
                    <label className="f">
                      <span>{t.contact.email}</span>
                      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </label>
                  </div>
                  <div className="row2">
                    <label className="f">
                      <span>{t.contact.company}</span>
                      <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                    </label>
                    <label className="f">
                      <span>{t.contact.timeline}</span>
                      <input
                        value={form.timeline}
                        onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                        placeholder={lang === "en" ? "e.g. March 2027" : "مثال: مارس ٢٠٢٧"}
                      />
                    </label>
                  </div>

                  <div className="f">
                    <span>{t.contact.type}</span>
                    <div className="picks">
                      {t.contact.types.map((x, i) => (
                        <button type="button" key={x} className={"pick" + (type === i ? " on" : "")} onClick={() => setType(i)}>
                          {x}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="f">
                    <span>{t.contact.budget}</span>
                    <div className="picks">
                      {t.contact.budgets.map((x, i) => (
                        <button type="button" key={x} className={"pick" + (budget === i ? " on" : "")} onClick={() => setBudget(i)}>
                          {x}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="f">
                    <span>{t.contact.message}</span>
                    <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  </label>

                  {err && <p className="err">{t.contact.required}</p>}

                  <div className="form-foot">
                    <button className="btn lime" type="submit">
                      {t.contact.submit}
                    </button>
                    <p className="demo">{t.contact.demo}</p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-grid">
          <div className="foot-brand">
            <span className="logo-mark big">S/24</span>
            <p>{t.footer.blurb}</p>
          </div>
          <div className="foot-col">
            <em>{t.footer.colWork}</em>
            {t.items.slice(0, 4).map((i) => (
              <a key={i.id} href="#work">
                {i[lang].title}
              </a>
            ))}
          </div>
          <div className="foot-col">
            <em>{t.footer.colStudio}</em>
            {t.nav.map((n) => (
              <a key={n.id} href={`#${n.id}`}>
                {n.label}
              </a>
            ))}
          </div>
          <div className="foot-col">
            <em>{t.contact.title}</em>
            <span>{t.footer.address}</span>
            <span>{t.footer.hours}</span>
            <span>hello@signal24.example</span>
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>{t.footer.rights}</span>
          <a href="#top">{t.footer.top} ↑</a>
        </div>
        <div className="wrap disclaimer">{t.footer.disclaimer}</div>
      </footer>

      {/* project modal */}
      {active && (
        <div className="modal" role="dialog" aria-modal="true" onClick={() => setOpenItem(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setOpenItem(null)} aria-label={t.work.close}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            <div className="modal-media">
              <img src={img(active.img)} alt={active[lang].title} />
            </div>
            <div className="modal-body">
              <span className="modal-client">{active[lang].client}</span>
              <h3>{active[lang].title}</h3>
              <p>{active[lang].body}</p>
              <dl>
                <div>
                  <dt>{t.work.year}</dt>
                  <dd>{active[lang].year}</dd>
                </div>
                <div>
                  <dt>{t.work.format}</dt>
                  <dd>{active[lang].format}</dd>
                </div>
                <div>
                  <dt>{t.work.role}</dt>
                  <dd>{active[lang].role}</dd>
                </div>
              </dl>
              <span className="modal-note">{t.work.preview}</span>
            </div>
          </div>
        </div>
      )}

      {/* reel modal */}
      {reel && (
        <div className="modal reel-modal" role="dialog" aria-modal="true" onClick={() => setReel(false)}>
          <div className="reel-box" onClick={(e) => e.stopPropagation()}>
            <div className="reel-screen">
              {reelStills.map((s, i) => (
                <img key={s} src={img(s)} alt="" className={i === reelIdx ? "on" : ""} />
              ))}
              <div className="reel-bars">
                {reelStills.map((s, i) => (
                  <span key={s} className={i === reelIdx ? "on" : ""} />
                ))}
              </div>
            </div>
            <div className="reel-foot">
              <span>{t.hero.reelNote}</span>
              <span className="reel-note">{t.footer.reelNote}</span>
            </div>
            <button className="modal-close" onClick={() => setReel(false)} aria-label={t.work.close}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
