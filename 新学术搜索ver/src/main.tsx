
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  import { imageRoute } from "./components/image-share/Routes";
  import { isWisPaperMarketing } from "./components/feature-seo/routes";
  import { CloudHostStates } from "./components/sandbox/CloudHostStates";
  import "./index.css";

  const desktopRoute = /^\/(zh|en)\/desktop\/?$/.exec(window.location.pathname);
  let page;
  if (desktopRoute && isWisPaperMarketing()) {
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.href = "/feature-seo/wispaper.webp";
    document.head.append(icon);
    const { default: DesktopLanding } = await import("./components/desktop/DesktopLanding");
    page = <DesktopLanding locale={desktopRoute[1] === "en" ? "en" : "zh"} />;
  } else {
    page = window.location.pathname === "/mock/cloud-host-states" ? <CloudHostStates /> : imageRoute() ?? <App />;
  }
  createRoot(document.getElementById("root")!).render(page);
