import { useState, useEffect } from "react";

export function useInstallPWA() {
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    function handler(e) {
      e.preventDefault();
      setPrompt(e);
    }

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function install() {
    if (!prompt) return;
    prompt.prompt();
    const result = await prompt.userChoice;
    if (result.outcome === "accepted") setPrompt(null);
  }

  return { canInstall: !!prompt, install };
}
