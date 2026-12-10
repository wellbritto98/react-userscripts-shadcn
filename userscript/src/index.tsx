import "./App.css";
import { createRoot } from "react-dom/client";
import App from "./App";
import { log } from "./utils";

log("React script has successfully started");

// Cria o container uma única vez e monta o React nele.
const containerId = "react-userscript-root";
if (!document.getElementById(containerId)) {
  const container = document.createElement("div");
  container.id = containerId;
  document.body.appendChild(container);
  createRoot(container).render(<App />);
}
