// Sandboxed preload: the ONLY bridge between the UI page and the main process. Narrow, explicit, no secrets returned.
const { contextBridge, ipcRenderer } = require("electron");

const call = (channel, ...args) =>
  ipcRenderer.invoke(channel, ...args).then((r) => {
    if (!r || !r.ok) throw new Error(r?.error ?? "unknown error");
    return r.data;
  });

contextBridge.exposeInMainWorld("api", {
  state: () => call("state"),
  jobs: () => call("jobs"),
  log: () => call("log"),
  saveCredentials: (values) => call("cred:save", values),
  clearAccount: (ref) => call("cred:clear", ref),
  connectYoutube: (ref) => call("yt:connect", ref),
  pickVideo: () => call("pick:video"),
  enqueue: (job) => call("job:enqueue", job),
  cancel: (id) => call("job:cancel", id),
  retry: (id, platform) => call("job:retry", id, platform),
  setSettings: (patch) => call("settings:set", patch),
  runNow: () => call("run:now"),
  openUrl: (url) => call("open:url", url),
});
