
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  import { imageRoute } from "./components/image-share/Routes";
  import { CloudHostStates } from "./components/sandbox/CloudHostStates";
  import "./index.css";

  const page = window.location.pathname === "/mock/cloud-host-states" ? <CloudHostStates /> : imageRoute() ?? <App />;
  createRoot(document.getElementById("root")!).render(page);
