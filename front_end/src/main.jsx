import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { GameSocketProvider } from "./websocket/GameSocketContext.jsx";
import { ChatSocketProvider } from "./websocket/ChatSocketContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GameSocketProvider>
      <ChatSocketProvider>
        <App />
      </ChatSocketProvider>
    </GameSocketProvider>
  </StrictMode>
);
