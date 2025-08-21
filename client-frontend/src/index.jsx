import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./WebApp.css";
import WebApp from "./WebApp";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <WebApp />
  </React.StrictMode>
);
