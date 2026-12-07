import { useState, useEffect } from "react";
import getTranslation from "../utils/translationController";

export default function useTranslation(word, origin, target) {
  const key = `${word}|${origin}|${target}`;
  const [state, setState] = useState({ key: "", data: null });

  useEffect(() => {
    if (!word) return;
    let cancelled = false; // ignore stale responses if the user clicks another word quickly
    getTranslation(word, origin, target).then((data) => {
      if (!cancelled) setState({ key, data });
    });
    return () => { cancelled = true; };
  }, [word, origin, target, key]);

  const ready = state.key === key;
  return { result: ready ? state.data : null, loading: !!word && !ready };
}