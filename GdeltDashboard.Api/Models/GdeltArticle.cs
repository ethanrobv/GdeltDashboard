namespace GdeltDashboard.Api.Models;

using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

/**
 * Represents a news article entity synchronized from the GDELT DOC API.
 * Contains metadata, source information, and persistence tracking.
 */
public class GdeltArticle
{
    /**
     * Unique identifier for local database persistence.
     */
    public int Id { get; init; }

    /**
     * The primary web address of the article.
     */
    [Required]
    [MaxLength(2048)]
    public required string Url { get; init; }

    /**
     * The mobile-optimized version of the article URL.
     */
    [MaxLength(2048)]
    [JsonPropertyName("url_mobile")]
    public string? UrlMobile { get; init; }

    /**
     * The headline or title of the news article.
     */
    [Required]
    [MaxLength(1024)]
    public required string Title { get; init; }

    /**
     * The timestamp of when GDELT first indexed the article.
     */
    [MaxLength(100)]
    [JsonPropertyName("seendate")]
    public string? SeenDate { get; init; }

    /**
     * The URL for the primary social media preview image.
     */
    [MaxLength(2048)]
    [JsonPropertyName("socialimage")]
    public string? SocialImage { get; init; }

    /**
     * The domain name of the hosting news organization.
     */
    [MaxLength(256)]
    public string? Domain { get; init; }

    /**
     * The primary language code of the article content.
     */
    [MaxLength(100)]
    public string? Language { get; init; }

    /**
     * The country of origin for the news source.
     */
    [MaxLength(100)]
    [JsonPropertyName("sourcecountry")]
    public string? SourceCountry { get; init; }

    /**
     * The UTC timestamp of when the record was persisted to the local database.
     */
    public DateTime DateFetched { get; set; }
}
