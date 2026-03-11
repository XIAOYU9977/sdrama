import { Link, useLocation } from "wouter";
import { Search, Menu, X, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Header() {
  const [location] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
      setSearchQuery("");
    }
  };

  const isActive = (path: string) => location === path;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex items-center justify-between py-4 gap-4">
        <div className="flex items-center gap-8 md:gap-12 pl-2">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 font-bold text-xl text-primary hover:text-primary/80 transition-colors cursor-pointer">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
                🎬
              </div>
              <span className="hidden sm:inline">SDrama</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/">
              <div
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  isActive("/")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Home
              </div>
            </Link>
            <Link href="/browse">
              <div
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  isActive("/browse")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Browse
              </div>
            </Link>
            <Link href="/movies">
              <div
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  isActive("/movies")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Movies
              </div>
            </Link>
            <Link href="/series">
              <div
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  isActive("/series")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Series
              </div>
            </Link>
            <Link href="/anime">
              <div
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  location.startsWith("/anime")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Anime
              </div>
            </Link>
            <Link href="/alphabet">
              <div
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  isActive("/alphabet")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                A-Z
              </div>
            </Link>
            <Link href="/history">
              <div
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  isActive("/history")
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                History
              </div>
            </Link>
          </nav>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="hidden sm:flex flex-1 mx-6">
          <div className="relative w-full max-w-sm">
            <input
              type="text"
              placeholder="Search dramas..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="flex items-center gap-2">
          <a
            href="https://t.me/MiniDramaSubIndo"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button className="hidden md:flex items-center gap-2 bg-[#229ED9] hover:bg-[#229ED9]/90 text-white">
              <Send className="w-4 h-4" />
              Join Telegram
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-[#229ED9] hover:text-[#229ED9]/80 hover:bg-[#229ED9]/10"
            >
              <Send className="w-4 h-4" />
            </Button>
          </a>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-border bg-card">
          <div className="container py-4 space-y-4">
            {/* Mobile Search */}
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search dramas..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Mobile Navigation */}
            <nav className="flex flex-col gap-2">
              <Link href="/">
                <div
                  className={`block px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    isActive("/")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Home
                </div>
              </Link>
              <Link href="/browse">
                <div
                  className={`block px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    isActive("/browse")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Browse
                </div>
              </Link>
              <Link href="/movies">
                <div
                  className={`block px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    isActive("/movies")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Movies
                </div>
              </Link>
              <Link href="/series">
                <div
                  className={`block px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    isActive("/series")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Series
                </div>
              </Link>
              <Link href="/anime">
                <div
                  className={`block px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    location.startsWith("/anime")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Anime
                </div>
              </Link>
              <Link href="/alphabet">
                <div
                  className={`block px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    isActive("/alphabet")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  A-Z
                </div>
              </Link>
              <Link href="/history">
                <div
                  className={`block px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    isActive("/history")
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  History
                </div>
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
