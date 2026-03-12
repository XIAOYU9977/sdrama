import { useMovieboxList } from "@/hooks/useMoviebox";
import { useTags } from "@/hooks/useDrama";
import { DramaCard } from "@/components/DramaCard";
import { Header } from "@/components/Header";
import { Loader2, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";

export default function MovieboxBrowse({ type }: { type: "movies" | "series" }) {
  const [page, setPage] = useState(1);
  const [tag, setTag] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const { data, isLoading, error, isFetching } = useMovieboxList(page, 24, { type, tag: tag || undefined });
  const { data: tagsData } = useTags();

  // Reset items when type or tag changes
  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [type, tag]);

  // Track which pages have been loaded to prevent duplicate appends from React Query refetches
  const loadedPagesRef = useRef<Set<number>>(new Set());

  // Accumulate items with dedup
  useEffect(() => {
    if (data?.data) {
      if (page === 1) {
        loadedPagesRef.current = new Set([1]);
        setItems(data.data);
      } else if (!loadedPagesRef.current.has(page)) {
        loadedPagesRef.current.add(page);
        setItems(prev => {
          const existingIds = new Set(prev.map((item: any) => item.id));
          const newItems = data.data.filter((item: any) => !existingIds.has(item.id));
          return [...prev, ...newItems];
        });
      }
    }
  }, [data, page]);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useCallback((node: HTMLDivElement | null) => {
    if (isLoading || isFetching) return;
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && data?.meta && page < data.meta.total_pages) {
        setPage(p => p + 1);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoading, isFetching, data, page]);

  const title = type === "movies" ? "All Movies" : "All Series";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <select 
            value={tag} 
            onChange={(e) => setTag(e.target.value)}
            className="px-4 py-2 rounded-lg bg-secondary text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-w-[200px]"
          >
            <option value="">All Genres</option>
            {tagsData?.data.map((t: any) => (
              <option key={t.id} value={t.en_name || t.name}>{t.en_name || t.name}</option>
            ))}
          </select>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive mb-8">
            <AlertCircle className="h-5 w-5" />
            <p>Failed to load {type}. Please try again later.</p>
          </div>
        )}

        {isLoading && page === 1 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 mb-8">
              {items.map((item: any, index: number) => {
                const isLast = index === items.length - 1;
                return (
                  <div key={item.id} ref={isLast ? loadMoreRef : null}>
                    <DramaCard drama={item} />
                  </div>
                );
              })}
            </div>
            
            {(isLoading || isFetching) && page > 1 && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            )}
            
            {data?.meta && page >= data.meta.total_pages && items.length > 0 && (
              <div className="text-center text-muted-foreground py-8">
                You've reached the end!
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
