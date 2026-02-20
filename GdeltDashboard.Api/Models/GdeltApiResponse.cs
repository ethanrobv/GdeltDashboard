namespace GdeltDashboard.Api.Models;

using System.Collections.Generic;

/**
 * Represents the root response object from the GDELT 2.0 DOC API.
 * Maps the top-level JSON structure to the internal article collection.
 */
public class GdeltApiResponse
{
    /**
     * The collection of news articles returned by the API query.
     */
    public List<GdeltArticle>? Articles { get; set; }
}
