import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router";
import App from './App.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/literata/wght.css';
import '@fontsource-variable/literata/wght-italic.css';
import './css/index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js");
  });

  const entrySrc = () =>
    document.querySelector('script[type="module"][src]')?.getAttribute("src");
  const loaded = entrySrc();
  let prompted = false;

  async function checkForUpdate() {
    if (prompted || !navigator.onLine) return;
    try {
      const res = await fetch(`/?check=${Date.now()}`, { cache: "no-store" });
      const latest = (await res.text()).match(
        /<script[^>]+type="module"[^>]+src="([^"]+)"/
      )?.[1];
      if (latest && loaded && latest !== loaded) {
        prompted = true;
        showUpdateBanner();
      }
    } catch {
      /* offline or network error: ignore */
    }
  }

  function showUpdateBanner() {
    const bar = document.createElement("div");
    bar.className = "update-banner";
    bar.innerHTML =
      'Nueva version disponible. <button style="margin-left:8px">Actualizar</button>';
    bar.querySelector("button").onclick = () => location.reload();
    document.body.appendChild(bar);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkForUpdate();
  });
  window.addEventListener("pageshow", checkForUpdate);
  window.addEventListener("focus", checkForUpdate);
}