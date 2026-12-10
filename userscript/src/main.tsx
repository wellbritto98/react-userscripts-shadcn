import { createRoot } from "react-dom/client";
import globalsStyle from "./globals.css?style";
import App from "./App";
import { ShadowRootProvider } from "./lib/shadow-root";
import { registerCssProperties } from "./lib/register-css-properties";
import { log } from "./utils";

const HOST_ID = "react-userscript-host";

function mount() {
  if (document.getElementById(HOST_ID)) return;

  // O host fica no DOM da página; o CSS do app vive só dentro do shadow root.
  const host = document.createElement("div");
  host.id = HOST_ID;
  document.body.append(host);

  const shadowRoot = host.attachShadow({ mode: "open" });
  shadowRoot.append(globalsStyle);
  registerCssProperties(globalsStyle);

  const container = document.createElement("div");
  container.id = "app";
  shadowRoot.append(container);

  createRoot(container).render(
    <ShadowRootProvider value={shadowRoot}>
      <App />
    </ShadowRootProvider>,
  );

  log("React userscript montado");
}

mount();
