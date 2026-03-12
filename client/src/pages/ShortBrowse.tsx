import { useShortList } from "@/hooks/useShort";
import { useProviders, useTags } from "@/hooks/useDrama";
import { DramaCard } from "@/components/DramaCard";
import { Header } from "@/components/Header";
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function ShortBrowse() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split("?")[1] || "");

  const [page, setPage] = useState(parseInt(params.get("page") || "1"));
  const [provider, setProvider] = useState(params.get("provider") || "");
  const [tag, setTag] = useState(params.get("tag") || "");
  const [language, setLanguage] = useState(params.get("language") || "");
  const [sortBy, setSortBy] = useState(params.get("sort_by") || "updated_at");
  const [sortOrder, setSortOrder] = useState(
    params.get("sort_order") || "desc"
  );

  const {
    data: dramaData,
    isLoading,
    error,
  } = useShortList(page, 24, {
    provider: provider || undefined,
    tag: tag || undefined,
    language: language || undefined,
    sort_by: sortBy,
    sort_order: sortOrder,
  });

  const { data: providersData } = useProviders();
  const { data: tagsData } = useTags();

  const handleFilterChange = () => {
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
          Short Dramas
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <aside className="md:col-span-1">
            <div className="sticky top-24 space-y-6 rounded-lg bg-card p-4">
              <h2 className="font-semibold text-card-foreground">Filters</h2>

              <div>
                <label className="block text-sm font-medium text-card-foreground mb-2">
                  Provider
                </label>
                <select
                  value={provider}
                  onChange={e => {
                    setProvider(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-secondary text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">All Short Drama</option>
                  {providersData?.data.map((p: any) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-card-foreground mb-2">
                  Tag
                </label>
                <select
                  value={tag}
                  onChange={e => {
                    setTag(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-secondary text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">All Tags</option>
                  {tagsData?.data.map((t: any) => (
                    <option key={t.id} value={t.en_name}>
                      {t.en_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-card-foreground mb-2">
                  Language
                </label>
                <select
                  value={language}
                  onChange={e => {
                    setLanguage(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-secondary text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">All Languages</option>
                  <option value="en">English</option>
                  <option value="id">Indonesian</option>
                  <option value="zh">Chinese</option>
                  <option value="ko">Korean</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-card-foreground mb-2">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={e => {
                    setSortBy(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-secondary text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="updated_at">Recently Updated</option>
                  <option value="created_at">Newest</option>
                  <option value="play_count">Most Popular</option>
                  <option value="title">Title</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-card-foreground mb-2">
                  Order
                </label>
                <select
                  value={sortOrder}
                  onChange={e => {
                    setSortOrder(e.target.value);
                    handleFilterChange();
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-secondary text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setProvider("");
                  setTag("");
                  setLanguage("");
                  setSortBy("updated_at");
                  setSortOrder("desc");
                  setPage(1);
                }}
              >
                Reset Filters
              </Button>
            </div>
          </aside>

          <div className="md:col-span-3">
            {error && (
              <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive mb-6">
                <AlertCircle className="h-5 w-5" />
                <p>Failed to load short dramas. Please try again later.</p>
              </div>
            )}

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 mb-8">
                  {dramaData?.data.map(drama => (
                    <DramaCard key={drama.id} drama={drama} />
                  ))}
                </div>

                {dramaData && dramaData.meta.total_pages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>

                    {Array.from({
                      length: Math.min(5, dramaData.meta.total_pages),
                    }).map((_, i) => {
                      const pageNum = Math.max(1, page - 2) + i;
                      if (pageNum > dramaData.meta.total_pages) return null;
                      return (
                        <Button
                          key={pageNum}
                          variant={pageNum === page ? "default" : "outline"}
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page === dramaData.meta.total_pages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
