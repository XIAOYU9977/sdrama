import { useShortList } from "@/hooks/useShort";
import { useProviders } from "@/hooks/useDrama";
import { Header } from "@/components/Header";
import { Loader2, AlertCircle, ListVideo, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [selectedProvider, setSelectedProvider] = useState<string>("all");

  const { data: providersData } = useProviders();
  
  const { data, isLoading, error } = useShortList(page, 20, {
    provider: selectedProvider === "all" ? undefined : selectedProvider,
  });

  const handleProviderChange = (providerSlug: string) => {
    setSelectedProvider(providerSlug);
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
        <div className="mb-8 flex items-center gap-3">
          <ListVideo className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Short Drama List</h1>
        </div>

        {/* Provider Toggle Buttons */}
        <div className="mb-8 flex overflow-x-auto pb-4 gap-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          <Button
            variant={selectedProvider === "all" ? "default" : "outline"}
            onClick={() => handleProviderChange("all")}
            className="rounded-full whitespace-nowrap shrink-0"
          >
            All Providers
          </Button>
          {providersData?.data?.map((p: any) => (
            <Button
              key={p.slug}
              variant={selectedProvider === p.slug ? "default" : "outline"}
              onClick={() => handleProviderChange(p.slug)}
              className="rounded-full whitespace-nowrap shrink-0"
            >
              {p.name}
            </Button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive mb-8">
            <AlertCircle className="h-5 w-5" />
            <p>Failed to load short drama list. Please try again later.</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !data?.data?.length ? (
          <div className="text-center py-20 text-muted-foreground">
            <ListVideo className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">No short dramas found for this provider.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
              {data?.data?.map(item => (
                <div key={item.id} className="group relative flex flex-col sm:flex-row gap-4 rounded-xl bg-card p-4 shadow-sm border border-border transition-all hover:shadow-md hover:border-primary/30">
                  {/* Poster */}
                  <div className="shrink-0 w-full sm:w-32 md:w-40 aspect-[2/3] overflow-hidden rounded-lg bg-muted relative">
                    <img 
                      src={item.cover_url} 
                      alt={item.title} 
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy" 
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Link href={`/drama/${item.id}`}>
                        <Button size="icon" className="rounded-full shadow-lg">
                          <Play className="h-5 w-5 fill-current" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                  
                  {/* Content & Table */}
                  <div className="flex flex-col flex-1 pb-2">
                    <div className="flex justify-between items-start mb-2">
                      <Link href={`/drama/${item.id}`}>
                        <h2 className="text-xl font-bold text-card-foreground line-clamp-2 hover:text-primary transition-colors cursor-pointer">
                          {item.title}
                        </h2>
                      </Link>
                    </div>

                    <div className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {(item as any).description || "No description available."}
                    </div>

                    {/* Provider Info Table inside the Card */}
                    <div className="mt-auto overflow-hidden rounded-md border border-border/50 bg-secondary/30">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead className="bg-secondary/50 text-secondary-foreground">
                          <tr>
                            <th className="px-3 py-2 font-medium">Provider</th>
                            <th className="px-3 py-2 font-medium">Episodes</th>
                            <th className="px-3 py-2 font-medium text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-border/50 hover:bg-muted/30 transition-colors">
                            <td className="px-3 py-2 text-foreground font-medium">
                              {item.provider_name || 'Original'}
                            </td>
                            <td className="px-3 py-2 text-muted-foreground">
                              {item.chapter_count} Eps
                            </td>
                            <td className="px-3 py-2 text-right">
                              <Link href={`/drama/${item.id}`}>
                                <Button size="sm" variant="ghost" className="h-7 text-xs px-2 hover:bg-primary/20 hover:text-primary">
                                  Watch
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {data?.meta?.total_pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8 border-t border-border pt-8">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {Array.from({
                  length: Math.min(5, data.meta.total_pages),
                }).map((_, i) => {
                  const pageNum = Math.max(1, page - 2) + i;
                  if (pageNum > data.meta.total_pages) return null;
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
                  disabled={page === data.meta.total_pages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
