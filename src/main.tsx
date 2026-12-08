import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
import { loadTheme } from "./storage";
import { applyTheme } from "./themes";

// Set colors before first paint so the window does not flash white.
applyTheme(loadTheme());

createRoot(document.getElementById("root")!).render(<App />);
