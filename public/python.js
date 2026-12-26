onmessage = async ({ data }) => {
  let out = "";
  function line(value) {
    out = (out + value + "\n").slice(-16000);
  }
  try {
    importScripts("/runtime/pyodide.js");
    const py = await loadPyodide({
      indexURL: location.origin + "/runtime/",
      stdout: line,
      stderr: line,
    });
    const value = await py.runPythonAsync(data);
    if (value !== undefined) line(String(value));
  } catch (error) {
    line(String(error));
  }
  postMessage(out || "Completed");
};
