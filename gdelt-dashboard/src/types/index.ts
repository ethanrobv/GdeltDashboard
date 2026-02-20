export interface GdeltArticle {
    id: number;
    url: string;
    urlMobile: string | null;
    title: string;
    seenDate: string | null;
    socialImage: string | null;
    domain: string | null;
    language: string | null;
    sourceCountry: string | null;
    dateFetched: string;
}

export interface MetricCount {
    name: string;
    count: number;
}

export interface TimelinePoint {
    date: string;
    count: number;
}

export interface ThemeMetrics {
    totalArticles: number;
    topDomains: MetricCount[];
    topCountries: MetricCount[];
    topLanguages: MetricCount[];
    timeline: TimelinePoint[];
}
