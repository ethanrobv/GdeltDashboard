namespace GdeltDashboard.Api.Models;

using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

/**
 * Encapsulates aggregate statistical data for the dashboard visualizations.
 * Provides distributions across domains, geography, and temporal trends.
 */
public class ThemeMetrics
{
    /**
     * Distribution of articles by hosting domain.
     */
    public List<MetricCount> TopDomains { get; init; } = [];

    /**
     * Distribution of articles by source country.
     */
    public List<MetricCount> TopCountries { get; init; } = [];

    /**
     * Distribution of articles by content language.
     */
    public List<MetricCount> TopLanguages { get; init; } = [];

    /**
     * Chronological data points for volume-over-time tracking.
     */
    public List<TimelinePoint> Timeline { get; init; } = [];

    /**
     * Total count of articles matching the current query context.
     */
    public int TotalArticles { get; init; }
}

/**
 * Represents a specific metric category and its associated frequency count.
 */
public class MetricCount
{
    /**
     * The name or label of the metric category.
     */
    [Required]
    [MaxLength(256)]
    public required string Name { get; init; }

    /**
     * The number of occurrences recorded for this metric.
     */
    public int Count { get; init; }
}

/**
 * Represents a single point in time for trend analysis.
 */
public class TimelinePoint
{
    /**
     * The formatted date string for the data point.
     */
    [Required]
    [MaxLength(100)]
    public required string Date { get; init; }

    /**
     * The number of articles recorded on this specific date.
     */
    public int Count { get; init; }
}
