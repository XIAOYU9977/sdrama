import { useState } from "react";
import { useAlphabetDramas } from "@/hooks/useDrama";
import { DramaCard } from "@/components/DramaCard";
import { Header } from "@/components/Header";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function Alphabet() {
  const [selectedLetter, setSelectedLetter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);

  const { data: alphabetData, isLoading, error } = useAlphabetDramas(selectedLetter, page, 20);

  const isShowingCounts = !selectedLetter;
  const counts = isShowingCounts && alphabetData && "data" in alphabetData ? (alphabetData.data as any[]) : [];
  const dramas = !isShowingCounts && alphabetData && "data" in alphabetData ? (alphabetData.data as any[]) : [];
  const meta = !isShowingCounts && alphabetData && "meta" in alphabetData ? (alphabetData as any).meta : null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
          Browse by Letter
        </h1>

        {/* Letter Selector */}
        <div className="mb-8 p-4 rounded-lg bg-card">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedLetter === undefined ? "default" : "outline"}
              onClick={() => {
                setSelectedLetter(undefined);
                setPage(1);
              }}
            >
              All
            </Button>
            {ALPHABET.map((letter) => (
              <Button
                key={letter}
                variant={selectedLetter === letter ? "default" : "outline"}
                onClick={() => {
                  setSelectedLetter(letter);
                  setPage(1);
                }}
              >
                {letter}
              </Button>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive mb-6">
            <AlertCircle className="h-5 w-5" />
            <p>Failed to load dramas. Please try again later.</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : isShowingCounts && counts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {counts.map((item: any) => (
              <button
                key={item.letter}
                onClick={() => {
                  setSelectedLetter(item.letter);
                  setPage(1);
                }}
                className="p-6 rounded-lg bg-card hover:bg-primary hover:text-primary-foreground transition-all duration-300 text-center"
              >
                <div className="text-3xl font-bold mb-2">{item.letter}</div>
                <div className="text-sm text-muted-foreground hover:text-inherit">
                  {item.count} dramas
                </div>
              </button>
            ))}
          </div>
        ) : dramas.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 mb-8">
              {dramas.map((drama: any) => (
                <DramaCard key={drama.id} drama={drama} />
              ))}
            </div>

            {meta && meta.total_pages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="text-muted-foreground">
                  Page {page} of {meta.total_pages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.min(meta.total_pages, page + 1))}
                  disabled={page === meta.total_pages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">
              No dramas found for this letter.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
