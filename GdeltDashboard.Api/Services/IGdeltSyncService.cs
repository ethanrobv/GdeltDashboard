namespace GdeltDashboard.Api.Services;

using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Models;

/**
 * Defines the contract for synchronizing and retrieving GDELT news data.
 * Handles the abstraction between the external DOC API and the local persistence layer.
 */
public interface IGdeltSyncService
{
    /**
     * Executes an upstream fetch from the GDELT API and persists unique records.
     * @param query - The GDELT-compatible search expression.
     * @param maxRecords - The requested limit for the synchronization batch.
     * @param ct - Token to monitor for operation cancellation.
     * @returns A task resolving to the collection of articles retrieved.
     */
    Task<List<GdeltArticle>> FetchAndStoreArticlesAsync(string query, int maxRecords = 50, CancellationToken ct = default);

    /**
     * Queries the local repository for paginated article data.
     * @param search - Optional filter for titles or URLs.
     * @param page - The current result page index.
     * @param pageSize - The number of records to return per page.
     * @param ct - Token to monitor for operation cancellation.
     * @returns A task resolving to a list of stored articles.
     */
    Task<List<GdeltArticle>> GetStoredArticlesAsync(string? search, int page = 1, int pageSize = 50, CancellationToken ct = default);

    /**
     * Aggregates stored article data into categorized metrics and trends.
     * @param search - Optional filter to narrow the scope of the aggregation.
     * @param ct - Token to monitor for operation cancellation.
     * @returns A task resolving to a ThemeMetrics aggregation object.
     */
    Task<ThemeMetrics> GetThemeMetricsAsync(string? search, CancellationToken ct = default);
}
