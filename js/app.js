function getIdxFromHash() {
  const n = parseInt(location.hash.slice(1), 10);
  return Number.isFinite(n) && n >= 1 && n <= COURSE.length ? n - 1 : 0;
}

function App() {
  const [idx, setIdx] = useState(getIdxFromHash);
  const tut = COURSE[idx];
  const part = PARTS[tut.part];

  useEffect(() => { window.scrollTo(0, 0); }, [idx]);

  useEffect(() => {
    const hash = `#${idx + 1}`;
    if (location.hash !== hash) location.hash = hash;
  }, [idx]);

  useEffect(() => {
    const onHash = () => setIdx(getIdxFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (i) => setIdx(Math.max(0, Math.min(COURSE.length - 1, i)));

  const pad = (n) => String(n + 1).padStart(2, "0");

  return (
    <React.Fragment>
      <header className="hdr">
        <div className="hdr-row">
          <div className="brand">
            <span className="triad"><i /><i /><i /></span>
            <b>three.js <span>// field guide</span></b>
          </div>
          <div className="hdr-controls">
            <select
              className="jump"
              value={idx}
              onChange={(e) => go(Number(e.target.value))}
              aria-label="Jump to tutorial"
            >
              {PARTS.map((p, pi) => (
                <optgroup key={pi} label={"PART " + pad(pi) + " — " + p.name}>
                  {COURSE.map((t, ti) =>
                    t.part === pi ? (
                      <option key={ti} value={ti}>
                        {pad(ti)} · {t.title}
                      </option>
                    ) : null
                  )}
                </optgroup>
              ))}
            </select>
            <button className="navbtn" onClick={() => go(idx - 1)} disabled={idx === 0}>
              &#8592; Prev
            </button>
            <button className="navbtn" onClick={() => go(idx + 1)} disabled={idx === COURSE.length - 1}>
              Next &#8594;
            </button>
          </div>
        </div>
        <nav className="rail" aria-label="Course progress">
          {COURSE.map((t, ti) => (
            <button
              key={ti}
              className={ti === idx ? "cur" : ti < idx ? "done" : ""}
              style={{ "--seg": PARTS[t.part].hex }}
              title={pad(ti) + " · " + t.title}
              aria-label={"Go to tutorial " + (ti + 1) + ": " + t.title}
              onClick={() => go(ti)}
            />
          ))}
        </nav>
      </header>

      <main key={idx} style={{ "--pc": part.hex }}>
        <div className="tut-head">
          <div className="eyebrow">
            PART {pad(tut.part)} — {part.name}
            <span className="count">· TUTORIAL {pad(idx)} / {COURSE.length}</span>
          </div>
          <h1 className="tut-title">{tut.title}</h1>
          <p className="tut-tagline">{tut.tagline}</p>
        </div>

        {tut.blocks.map((b, bi) => <Block key={bi} block={b} />)}

        <div className="foot-nav">
          <button className="foot-card" onClick={() => go(idx - 1)} disabled={idx === 0}>
            <small>&#8592; PREVIOUS</small>
            <span>{idx > 0 ? COURSE[idx - 1].title : ""}</span>
          </button>
          <button className="foot-card next" onClick={() => go(idx + 1)} disabled={idx === COURSE.length - 1}>
            <small>NEXT &#8594;</small>
            <span>{idx < COURSE.length - 1 ? COURSE[idx + 1].title : ""}</span>
          </button>
        </div>
      </main>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
