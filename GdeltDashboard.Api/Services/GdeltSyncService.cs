namespace GdeltDashboard.Api.Services;

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Models;
using Data;
using System.Net;
using System.Net.Http.Json;

/**
 * Manages the orchestration of news data between the GDELT DOC API and the local repository.
 * Enforces strict rate-limit compliance through stateful caching and prevents duplicate ingestion.
 */
public class GdeltSyncService(
    HttpClient httpClient,
    GdeltDbContext dbContext,
    IMemoryCache cache)
    : IGdeltSyncService
{
    /**
     * Synchronizes external article data into the local database.
     * Implements a 10-minute topic-specific cooldown and a 15-minute global fallback on 429 responses.
     */
    public async Task<List<GdeltArticle>> FetchAndStoreArticlesAsync(string query, int maxRecords = 50, CancellationToken ct = default)
    {
        string normalizedQuery = query.Trim().ToLowerInvariant();
        string lockKey = $"lock_{normalizedQuery}";

        if (cache.TryGetValue(lockKey, out _))
        {
            throw new Exception("Throttled: This topic was synced recently. Try again in 10 minutes.");
        }

        try
        {
            string requestUrl = $"?query={Uri.EscapeDataString(normalizedQuery)}&mode=artlist&format=json&maxrecords={maxRecords}";
            var response = await httpClient.GetAsync(requestUrl, ct);

            if (response.StatusCode == HttpStatusCode.TooManyRequests)
            {
                cache.Set(lockKey, true, TimeSpan.FromMinutes(15));
                throw new Exception("GDELT API rate limit exceeded. Cooling down for 15 minutes.");
            }

            response.EnsureSuccessStatusCode();

            var apiResponse = await response.Content.ReadFromJsonAsync<GdeltApiResponse>(cancellationToken: ct);
            if (apiResponse?.Articles == null || apiResponse.Articles.Count == 0)
            {
                return [];
            }

            var urls = apiResponse.Articles.Select(a => a.Url).ToList();
            var existingUrls = await dbContext.Articles
                .Where(a => urls.Contains(a.Url))
                .Select(a => a.Url)
                .ToListAsync(ct);

            var newArticles = apiResponse.Articles
                .Where(a => !existingUrls.Contains(a.Url))
                .ToList();

            if (newArticles.Count > 0)
            {
                DateTime now = DateTime.UtcNow;
                foreach (var article in newArticles)
                {
                    article.DateFetched = now;
                }

                await dbContext.Articles.AddRangeAsync(newArticles, ct);
                await dbContext.SaveChangesAsync(ct);
            }

            cache.Set(lockKey, true, TimeSpan.FromMinutes(10));
            return apiResponse.Articles;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new Exception("The GDELT API request timed out due to upstream latency.");
        }
    }

    /**
     * Retrieves a paginated subset of articles from the local repository.
     */
    public async Task<List<GdeltArticle>> GetStoredArticlesAsync(string? search, int page = 1, int pageSize = 50, CancellationToken ct = default)
    {
        var query = dbContext.Articles.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            string cleanSearch = search.Trim();
            query = query.Where(a => a.Title.Contains(cleanSearch) || a.Url.Contains(cleanSearch));
        }

        return await query.OrderByDescending(a => a.DateFetched)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);
    }

    /**
     * Aggregates stored article data into thematic metrics and chronological trends.
     */
    public async Task<ThemeMetrics> GetThemeMetricsAsync(string? search, CancellationToken ct = default)
    {
        var baseQuery = dbContext.Articles.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            string cleanSearch = search.Trim();
            baseQuery = baseQuery.Where(a => a.Title.Contains(cleanSearch) || a.Url.Contains(cleanSearch));
        }

        int total = await baseQuery.CountAsync(ct);

        var topDomains = await baseQuery
            .Where(a => a.Domain != null)
            .GroupBy(a => a.Domain)
            .Select(g => new MetricCount { Name = g.Key!, Count = g.Count() })
            .OrderByDescending(d => d.Count)
            .Take(5)
            .ToListAsync(ct);

        var topCountries = await baseQuery
            .Where(a => a.SourceCountry != null)
            .GroupBy(a => a.SourceCountry)
            .Select(g => new MetricCount { Name = g.Key!, Count = g.Count() })
            .OrderByDescending(d => d.Count)
            .Take(5)
            .ToListAsync(ct);

        var topLanguages = await baseQuery
            .Where(a => a.Language != null)
            .GroupBy(a => a.Language)
            .Select(g => new MetricCount { Name = g.Key!, Count = g.Count() })
            .OrderByDescending(d => d.Count)
            .Take(5)
            .ToListAsync(ct);

        var timelineData = await baseQuery
            .GroupBy(a => a.DateFetched.Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .OrderBy(t => t.Date)
            .ToListAsync(ct);

        return new ThemeMetrics
        {
            TotalArticles = total,
            TopDomains = topDomains,
            TopCountries = topCountries,
            TopLanguages = topLanguages,
            Timeline = timelineData.Select(t => new TimelinePoint
            {
                Date = t.Date.ToString("MM/dd/yyyy"),
                Count = t.Count
            }).ToList()
        };
    }
}
