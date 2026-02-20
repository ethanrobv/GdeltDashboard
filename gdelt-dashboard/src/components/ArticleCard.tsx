import { useState } from 'react';
import type { GdeltArticle } from '../types';

interface ArticleCardProps {
    article: GdeltArticle;
}

/**
 * Renders an individual news article card with support for fallback imagery.
 */
export function ArticleCard({ article }: ArticleCardProps) {
    const [imageError, setImageError] = useState<boolean>(false);

    return (
        <a
            href={article.url}
            target='_blank'
            rel='noreferrer'
            className='flex flex-col h-full min-h-[350px] overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:shadow-lg hover:border-blue-300 group'
        >
            <div className='aspect-video w-full overflow-hidden bg-gray-50 border-b border-gray-100 relative'>
                {article.socialImage && !imageError ? (
                    <img
                        src={article.socialImage}
                        referrerPolicy='no-referrer'
                        loading='lazy'
                        className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
                        alt={article.title}
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className='flex h-full items-center justify-center text-xs font-semibold text-gray-400 uppercase'>
                        No Image
                    </div>
                )}
            </div>
            <div className='p-5 flex flex-col flex-grow'>
                <div className='mb-2 text-[10px] font-bold text-blue-600 truncate uppercase tracking-tight'>
                    {article.domain || 'Source Unknown'}
                </div>
                <h3 className='line-clamp-3 text-sm font-semibold leading-snug text-gray-900'>
                    {article.title}
                </h3>
                <div className='mt-auto pt-4 flex items-center justify-between text-[11px] font-medium text-gray-500'>
                    <span>
                        {new Date(article.dateFetched).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                        })}
                    </span>
                    {article.language && (
                        <span className='px-1.5 py-0.5 bg-gray-100 rounded uppercase'>
                            {article.language}
                        </span>
                    )}
                </div>
            </div>
        </a>
    );
}
