import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

export function useWatchHistory(page = 1, perPage = 20) {
  const { user } = useAuth();
  
  return trpc.history.getList.useQuery(
    { page, per_page: perPage },
    { enabled: !!user } // Only fetch if user is logged in
  );
}

export function useUpdateWatchHistory() {
  const { user } = useAuth();
  const mutation = trpc.history.upsertProgress.useMutation();

  const updateProgress = async (data: {
    mediaType: "drama" | "movie" | "series";
    mediaId: number;
    title: string;
    coverUrl?: string;
    episodeIndex: number;
    progressSeconds: number;
  }) => {
    if (!user) return; // Silent return if not logged in
    return mutation.mutateAsync(data);
  };

  return {
    updateProgress,
    isLoading: mutation.isPending
  };
}
