import { useGdelt } from './hooks/useGdelt';
import { DashboardVisualizer } from './components/DashboardVisualizer';
import { ArticleCard } from './components/ArticleCard';

/**
 * Main application component for the GDELT Explorer.
 * Orchestrates the search interface, data visualizations, and paginated article feed.
 */
export default function App() {
    const {
        searchTerm,
        debouncedSearch,
        page,
        metrics,
        articles,
        isMetricsLoading,
        isGridLoading,
        isSyncing,
        error,
        handleSearchChange,
        handleForceSync,
        setNextPage,
        setPrevPage,
    } = useGdelt();

    return (
        <div className='min-h-screen bg-gray-50 font-sans text-gray-900'>
            <header className='border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm'>
                <div className='mx-auto max-w-7xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4'>
                    <div>
                        <h1 className='text-xl font-bold text-gray-900 tracking-tight'>GDELT Explorer</h1>
                        <div className='text-sm font-medium text-gray-500 mt-1'>
                            {metrics?.totalArticles?.toLocaleString() || 0} Articles Indexed
                        </div>
                    </div>
                    <form onSubmit={handleForceSync} className='flex items-center gap-3 w-full sm:w-auto'>
                        <input
                            type='text'
                            value={searchTerm}
                            onChange={handleSearchChange}
                            placeholder='Filter dataset...'
                            className='flex-grow sm:w-64 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all'
                        />
                        <button
                            type='submit'
                            disabled={isSyncing || !debouncedSearch}
                            className='whitespace-nowrap rounded-md bg-blue-600 px-6 py-2 text-sm font-semibold text-white transition-all hover:bg-blue-700 disabled:opacity-50 shadow-sm'
                        >
                            {isSyncing ? 'Syncing...' : 'Fetch Data'}
                        </button>
                    </form>
                </div>
            </header>

            <main className='mx-auto max-w-7xl px-6 py-8'>
                {error && (
                    <div className='mb-8 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 shadow-sm'>
                        <span className='font-bold mr-2'>Error:</span> {error.message}
                    </div>
                )}

                <DashboardVisualizer metrics={metrics} isLoading={isMetricsLoading}/>

                <div className='bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden'>
                    <div className='h-16 px-6 flex justify-between items-center border-b border-gray-200 bg-gray-50/50'>
                        <h2 className='text-base font-semibold text-gray-900'>Article Feed</h2>
                        <div className='flex items-center gap-2'>
                            <button
                                onClick={setPrevPage}
                                className='w-24 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:text-blue-600 disabled:opacity-30 transition-colors'
                                disabled={page === 1 || isGridLoading}
                            >
                                Previous
                            </button>

                            <div className='flex items-center justify-center bg-gray-100 rounded-md px-4 py-1.5 min-w-[100px]'>
                                <span className='text-xs font-bold text-gray-400 uppercase mr-2 select-none'>Page</span>
                                <span className='text-sm font-bold text-gray-700 tabular-nums'>
                                    {page}
                                </span>
                            </div>

                            <button
                                onClick={setNextPage}
                                className='w-24 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:text-blue-600 disabled:opacity-30 transition-colors'
                                disabled={articles.length < 8 || isGridLoading}
                            >
                                Next
                            </button>
                        </div>
                    </div>

                    <div className='min-h-[850px] p-6'>
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr'>
                            {isGridLoading ? (
                                [...Array(8)].map((_, i) => (
                                    <div
                                        key={i}
                                        className='min-h-[350px] bg-gray-50 rounded-xl animate-pulse border border-gray-200'
                                    />
                                ))
                            ) : articles.length > 0 ? (
                                articles.map((article) => (
                                    <ArticleCard key={article.id} article={article}/>
                                ))
                            ) : null}
                        </div>

                        {!isGridLoading && articles.length === 0 && !error && (
                            <div className='flex h-[600px] flex-col items-center justify-center text-gray-500'>
                                <div className='text-base font-semibold text-gray-700 mb-1'>No articles found</div>
                                <div className='text-sm'>
                                    {debouncedSearch ? `No results for "${debouncedSearch}"` : 'The database is empty.'}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
