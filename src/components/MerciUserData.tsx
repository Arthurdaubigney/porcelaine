"use client";

import { useEffect } from "react";
import { CONSENT_KEY } from "./GoogleTag";

/**
 * Page /merci uniquement. Le script de lecture (voir merci/page.tsx) a déjà effacé l'e-mail et le
 * téléphone de l'URL ; ici on les déclare à Google (gtag « set user_data ») si, et seulement si, le
 * visiteur a déjà accepté les cookies. Sinon ils restent en mémoire, jamais stockés, et ne sont
 * déclarés que si le visiteur accepte ensuite via le bandeau (CookieBanner).
 *
 * Doit être rendu AVANT le script de conversion : les effets s'exécutent dans l'ordre de l'arbre,
 * après la balise Google du layout (consentement, js, config) et avant l'événement de conversion.
 */
export function MerciUserData() {
  useEffect(() => {
    let granted = false;
    try {
      granted = localStorage.getItem(CONSENT_KEY) === "granted";
    } catch {
      /* stockage indisponible : on considère le consentement non donné */
    }
    if (granted) window.__declareUserData?.();
  }, []);
  return null;
}
