function LabBlock({ block }) {
  const [code, setCode] = useState(block.code);
  const [edKey, setEdKey] = useState(0);
  const [status, setStatus] = useState({ state: "idle", msg: "" });
  const [full, setFull] = useState(false);
  const hostRef = useRef(null);
  const codeRef = useRef(code);
  codeRef.current = code;

  useEffect(() => {
    if (!full) return;
    const onKey = (e) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  const run = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;
    const res = runSceneCode(codeRef.current, host, (msg) => {
      setStatus({ state: "error", msg });
    });
    setStatus(res.ok ? { state: "running", msg: "" }
                     : { state: "error", msg: res.msg });
  }, []);

  const reset = useCallback(() => {
    setCode(block.code);
    codeRef.current = block.code;
    setEdKey((k) => k + 1);
    run();
  }, [run, block.code]);

  useEffect(() => {
    const t = setTimeout(run, 60); // let layout settle so width/height are real
    return () => {
      clearTimeout(t);
      disposeHost(hostRef.current);
    };
  }, [run]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let lastW = host.clientWidth, lastH = host.clientHeight;
    let tid = null;
    const ro = new ResizeObserver(() => {
      const w = host.clientWidth, h = host.clientHeight;
      if (w === lastW && h === lastH) return;
      lastW = w; lastH = h;
      clearTimeout(tid);
      tid = setTimeout(run, 60);
    });
    ro.observe(host);
    return () => { ro.disconnect(); clearTimeout(tid); };
  }, [run]);

  const dotClass = "dot" +
    (status.state === "running" ? " running" :
     status.state === "error" ? " error" : "");
  const statusText =
    status.state === "running" ? "running" :
    status.state === "error" ? "error" : "idle";

  return (
    <section className="block">
      <div className="prose" dangerouslySetInnerHTML={{ __html: block.html }} />
      <div className={`lab${full ? " fullscreen" : ""}`}>
        <div className="pane">
          <div className="pane-bar">
            <span className="pane-label">CODE</span>
            <span className="sp" />
            <button className="tbtn" onClick={reset}>Reset</button>
            <button className="run" onClick={run}>&#9654; Run</button>
          </div>
          <Editor key={edKey} initial={code} onChange={setCode} onRun={run} />
        </div>
        <div className="pane">
          <div className="pane-bar">
            <span className="pane-label">VIEWPORT</span>
            <span className="sp" />
            <span className={dotClass} />
            <span className="status-txt">{statusText}</span>
            <button className="tbtn" onClick={() => setFull(f => !f)} title={full ? "Exit fullscreen (Esc)" : "Fullscreen"}>
              {full ? "✕ Exit" : "⛶"}
            </button>
          </div>
          <div className="scene-wrap">
            <div className="scene-host" ref={hostRef} />
            {status.state === "error" && (
              <div className="scene-error">
                <b>RUNTIME ERROR</b>
                <pre>{status.msg}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
