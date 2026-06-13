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
