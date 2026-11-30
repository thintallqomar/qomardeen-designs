import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { i18nReady } from "./i18n";

// The font stylesheet is fetched early (preload) without blocking the first paint; switch it on now.
// Done here rather than with an inline onload, so it keeps working under a strict Content-Security-Policy.
document.querySelectorAll<HTMLLinkElement>('link[data-font-css]').forEach(l => { l.media = 'all'; });

// Wait for the visitor's language file (instant for English, a few KB otherwise) so the first paint is
// already in the right language. If it fails, the English fallback shows.
const render = () => createRoot(document.getElementById("root")!).render(<App />);
i18nReady.then(render, render);
