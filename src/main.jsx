import React from "react";
import ReactDOM from "react-dom/client";
// Must run before React replaces the pre-rendered copy (see the module).
import "./utils/prerendered";
import App from "./App";
import { initTracking } from "./utils/tracking";
import "./index.css";
import { LocationProvider } from "./components/context/LocationContext";

initTracking();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LocationProvider>
      <App />
    </LocationProvider>
  </React.StrictMode>
);
