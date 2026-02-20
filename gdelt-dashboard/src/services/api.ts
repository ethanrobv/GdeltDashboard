import type { GdeltArticle, ThemeMetrics } from '../types';

const BASE_URL = 'http://localhost:5257/api/articles';

/**
 * Retrieves a paginated list of articles from the local database repository.
 * @param search - Optional string to filter records by title or URL.
 * @param page - The current page index for result sets.
 * @param pageSize - The maximum number of records to return per request.
 * @returns A promise resolving to an array of GdeltArticle objects.
 */
export const fetchStoredArticles = async (
    search: string = '',
    page: number = 1,
    pageSize: number = 50
): Promise<GdeltArticle[]> => {
    const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString()
    });

    const trimmedSearch = search.trim();
    if (trimmedSearch) {
        params.append('search', trimmedSearch);
    }

    const response = await fetch(`${BASE_URL}?${params.toString()}`);

    if (!response.ok) {
        throw new Error(`Article fetch failed with status: ${response.status}`);
    }

    return response.json();
};

/**
 * Initiates an upstream synchronization request with the GDELT API.
 * @param query - The search term or GDELT-compatible query string.
 * @param maxRecords - The requested limit for the synchronization batch.
 * @returns A promise resolving to the list of articles added or updated during the sync.
 */
export const syncGdeltArticles = async (
    query: string,
    maxRecords: number = 50
): Promise<GdeltArticle[]> => {
    const params = new URLSearchParams({
        query: query.trim(),
        maxRecords: maxRecords.toString()
    });

    const response = await fetch(`${BASE_URL}/sync?${params.toString()}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        const message = await response.text().catch(() => response.statusText);
        throw new Error(message || 'Synchronization failed due to an upstream or rate-limit error');
    }

    return response.json();
};

/**
 * Retrieves statistical aggregations for domains, countries, and languages.
 * @param search - Optional string to filter metrics based on specific topics.
 * @returns A promise resolving to the ThemeMetrics aggregation object.
 */
export const fetchThemeMetrics = async (search: string = ''): Promise<ThemeMetrics> => {
    const params = new URLSearchParams();
    const trimmedSearch = search.trim();

    if (trimmedSearch) {
        params.append('search', trimmedSearch);
    }

    const response = await fetch(`${BASE_URL}/stats?${params.toString()}`);

    if (!response.ok) {
        throw new Error(`Metric fetch failed with status: ${response.status}`);
    }

    return response.json();
};
