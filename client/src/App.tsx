import * as React from "react";
import { Toaster } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Browse from "./pages/Browse";
import Search from "./pages/Search";
import DramaDetail from "./pages/DramaDetail";
import Alphabet from "./pages/Alphabet";
import NotFound from "./pages/NotFound";

// Fix: Import TooltipProvider yang benar
import { TooltipProvider } from "@radix-ui/react-tooltip";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/browse" component={Browse} />
      <Route path="/search" component={Search} />
      <Route path="/drama/:id" component={DramaDetail} />
      <Route path="/alphabet" component={Alphabet} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      {/* Fix: ThemeProvider sudah punya children prop */}
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster richColors position="top-right" />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;