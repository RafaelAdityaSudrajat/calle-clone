import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import App from "./App";
import { queryClient } from "@/app/providers/query-client";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { SessionBootstrap } from "@/app/providers/session-bootstrap"; // ★
import { registerSessionHandlers } from "@/app/providers/session-handlers"; // ★
import "./index.css";

registerSessionHandlers(queryClient); // ★ dipanggil sekali, sebelum render

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SessionBootstrap>
        {/* ★ */}
        <BrowserRouter>
          <App />
          <ReactQueryDevtools initialIsOpen={false} />
        </BrowserRouter>
      </SessionBootstrap>
      <Toaster position="top-center" />
    </QueryClientProvider>
  </StrictMode>,
);
