const { useState, useRef, useEffect, useCallback } = React;

function Editor({ initial, onChange, onRun }) {
  const hostRef = useRef(null);
  const changeRef = useRef(onChange);  changeRef.current = onChange;
  const runRef = useRef(onRun);        runRef.current = onRun;
  const editorRef = useRef(null);

  useEffect(() => {
    let editor;
    window.__monacoReady.then(() => {
      if (!hostRef.current) return;
      monaco.editor.defineTheme('course-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [],
        colors: {
          'editor.background': '#161a21',
          'editor.lineHighlightBackground': '#1b2029',
          'editorLineNumber.foreground': '#3a4252',
          'editorLineNumber.activeForeground': '#5d6575',
          'editor.selectionBackground': '#2a3447',
          'editorGutter.background': '#161a21',
        },
      });
      editor = monaco.editor.create(hostRef.current, {
        value: initial,
        language: 'javascript',
        theme: 'course-dark',
        fontSize: 13,
        lineHeight: 20,
        fontFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabSize: 2,
        renderLineHighlight: 'line',
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
      });
      editorRef.current = editor;
      editor.onDidChangeModelContent(() => changeRef.current(editor.getValue()));
      editor.addAction({
        id: 'run-code',
        label: 'Run Code',
        keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
        run: () => runRef.current(),
      });
      const ro = new ResizeObserver(() => editor.layout());
      ro.observe(hostRef.current);
      editor._courseRo = ro;
    });
    return () => {
      if (editorRef.current) {
        if (editorRef.current._courseRo) editorRef.current._courseRo.disconnect();
        editorRef.current.dispose();
        editorRef.current = null;
      }
    };
  }, []);

  return <div className="editor" ref={hostRef} style={{ overflow: 'hidden' }} />;
}

function Block({ block }) {
  if (!block.code) {
    return (
      <section className="block">
        <div className="prose" dangerouslySetInnerHTML={{ __html: block.html }} />
      </section>
    );
  }
  return <LabBlock block={block} />;
}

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

function getIdxFromHash() {
  const n = parseInt(location.hash.slice(1), 10);
  return Number.isFinite(n) && n >= 1 && n <= COURSE.length ? n - 1 : 0;
}

