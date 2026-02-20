import { useState, useCallback } from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchStoredArticles, syncGdeltArticles, fetchThemeMetrics } from '../services/api';
import { useDebounce } from './useDebounce';

/**
 * Orchestrates data fetching and state management for the GDELT intelligence dashboard.
 * Separates local database queries from upstream API synchronizations to mitigate rate limiting.
 */
export function useGdelt() {
    const queryClient = useQueryClient();
    const [page, setPage] = useState<number>(1);
    const [searchTerm, setSearchTerm] = useState<string>('America');
    const debouncedSearch = useDebounce(searchTerm, 500);

    /**
     * Retrieves thematic aggregations from the local repository.
     */
    const { data: metrics, isLoading: isMetricsLoading } = useQuery({
        queryKey: ['metrics', debouncedSearch],
        queryFn: () => fetchThemeMetrics(debouncedSearch),
        staleTime: 60000,
    });

    /**
     * Retrieves paginated article records from the local repository.
     */
    const { data: articles = [], isLoading: isGridLoading } = useQuery({
        queryKey: ['articles', debouncedSearch, page],
        queryFn: () => fetchStoredArticles(debouncedSearch, page, 8),
        staleTime: 60000,
    });

    /**
     * Executes an upstream synchronization batch for the current search context.
     */
    const syncMutation = useMutation({
        mutationFn: (query: string) => syncGdeltArticles(query, 50),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['articles'] });
            void queryClient.invalidateQueries({ queryKey: ['metrics'] });
        },
    });

    /**
     * Updates the search term state and resets pagination.
     */
    const handleSearchChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setPage(1);
    }, []);

    /**
     * Triggers a manual synchronization with the GDELT API.
     */
    const handleForceSync = useCallback((e?: SyntheticEvent) => {
        if (e) {
            e.preventDefault();
        }

        if (!syncMutation.isPending) {
            syncMutation.mutate(debouncedSearch);
        }
    }, [debouncedSearch, syncMutation]);

    /**
     * Advances to the next result page.
     */
    const setNextPage = useCallback(() => setPage((p) => p + 1), []);

    /**
     * Reverts to the previous result page, clamped to a minimum of 1.
     */
    const setPrevPage = useCallback(() => setPage((p) => Math.max(1, p - 1)), []);

    return {
        searchTerm,
        debouncedSearch,
        page,
        metrics,
        articles,
        isMetricsLoading,
        isGridLoading,
        isSyncing: syncMutation.isPending,
        error: syncMutation.error as Error | null,
        handleSearchChange,
        handleForceSync,
        setNextPage,
        setPrevPage,
    };
}
