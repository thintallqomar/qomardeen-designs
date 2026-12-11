import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { i18nReady } from "./i18n";

// Wait for the visitor's language file (instant for English, a few KB otherwise) so the first paint is
// already in the right language. If it fails, the English fallback shows.
const render = () => createRoot(document.getElementById("root")!).render(<App />);
i18nReady.then(render, render);
