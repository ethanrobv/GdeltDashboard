namespace GdeltDashboard.Api.Controllers;

using Microsoft.AspNetCore.Mvc;
using Services;
using Models;

/**
 * Handles incoming API requests for article synchronization and retrieval.
 * Maps HTTP verbs to the underlying GDELT synchronization service.
 */
[ApiController]
[Route("api/[controller]")]
public class ArticlesController(IGdeltSyncService syncService) : ControllerBase
{
    /**
     * Synchronizes news data from the GDELT API into the local repository.
     */
    [HttpPost("sync")]
    public async Task<ActionResult<List<GdeltArticle>>> Sync([FromQuery] string query, [FromQuery] int maxRecords, CancellationToken ct)
    {
        var articles = await syncService.FetchAndStoreArticlesAsync(query, maxRecords, ct);
        return Ok(articles);
    }

    /**
     * Fetches a paginated list of articles from the database.
     */
    [HttpGet]
    public async Task<ActionResult<List<GdeltArticle>>> Get([FromQuery] string? search, [FromQuery] int page = 1, [FromQuery] int pageSize = 50, CancellationToken ct = default)
    {
        var actualPage = page <= 0 ? 1 : page;
        var actualPageSize = pageSize <= 0 ? 50 : pageSize;

        var articles = await syncService.GetStoredArticlesAsync(search, actualPage, actualPageSize, ct);
        return Ok(articles);
    }

    /**
     * Retrieves statistical metrics and timeline trends for the dashboard.
     */
    [HttpGet("stats")]
    public async Task<ActionResult<ThemeMetrics>> GetStats([FromQuery] string? search, CancellationToken ct)
    {
        var metrics = await syncService.GetThemeMetricsAsync(search, ct);
        return Ok(metrics);
    }
}
