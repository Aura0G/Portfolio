import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { motion } from "./motion";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// Start downloading the 3D scene immediately so the start gate has something real to wait for.
if (!motion.isReduced()) void import("./staircase");
