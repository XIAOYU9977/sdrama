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
import HistoryPage from "./pages/History";
import MovieboxDetail from "./pages/MovieboxDetail";
import MovieboxBrowse from "./pages/MovieboxBrowse";
import AnimeHome from "./pages/AnimeHome";
import AnimeBrowse from "./pages/AnimeBrowse";
import AnimeDetail from "./pages/AnimeDetail";
import ShortBrowse from "./pages/ShortBrowse";

// Fix: Import TooltipProvider yang benar
import { TooltipProvider } from "@radix-ui/react-tooltip";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/browse" component={Browse} />
      <Route path="/movies">
        <MovieboxBrowse type="movies" />
      </Route>
      <Route path="/series">
        <MovieboxBrowse type="series" />
      </Route>
      <Route path="/moviebox/:id" component={MovieboxDetail} />
      <Route path="/shorts" component={ShortBrowse} />
      <Route path="/anime" component={AnimeHome} />
      <Route path="/anime/browse" component={AnimeBrowse} />
      <Route path="/anime/:id" component={AnimeDetail} />
      <Route path="/history" component={HistoryPage} />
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