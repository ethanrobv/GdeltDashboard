import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Legend,
    Cell
} from 'recharts';
import type { ThemeMetrics } from '../types';

interface DashboardVisualizerProps {
    /** The aggregate GDELT data retrieved from the API. */
    metrics: ThemeMetrics | undefined;
    /** Indicates if the data is currently being fetched. */
    isLoading: boolean;
}

const COLORS = [
    'var(--color-blue-500)',
    'var(--color-emerald-500)',
    'var(--color-amber-500)',
    'var(--color-red-500)',
    'var(--color-indigo-500)'
];

/**
 * Renders visualizations for GDELT article data.
 * Resolves ResponsiveContainer width(-1) errors by using min-w-0 on grid cells
 * and providing explicit height props to the charts.
 */
export function DashboardVisualizer({ metrics, isLoading }: DashboardVisualizerProps) {
    if (isLoading || !metrics) {
        return (
            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8'>
                <div className='xl:col-span-2 h-[400px] bg-white rounded-xl border border-gray-200 animate-pulse' />
                <div className='h-[400px] bg-white rounded-xl border border-gray-200 animate-pulse' />
                <div className='h-[400px] bg-white rounded-xl border border-gray-200 animate-pulse' />
            </div>
        );
    }

    return (
        <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8 items-start'>
            {/* Volume Timeline */}
            <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm xl:col-span-2 min-w-0'>
                <h3 className='text-sm font-semibold text-gray-700 mb-6'>Article Volume</h3>
                <ResponsiveContainer width='99%' height={300}>
                    <AreaChart data={metrics.timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id='colorCount' x1='0' y1='0' x2='0' y2='1'>
                                <stop offset='5%' stopColor='var(--color-blue-500)' stopOpacity={0.2} />
                                <stop offset='95%' stopColor='var(--color-blue-500)' stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='var(--color-gray-200)' />
                        <XAxis
                            dataKey='date'
                            tick={{ fill: 'var(--color-gray-500)', fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fill: 'var(--color-gray-500)', fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--color-white)',
                                borderColor: 'var(--color-gray-200)',
                                borderRadius: '8px'
                            }}
                        />
                        <Area
                            name='Articles'
                            type='monotone'
                            dataKey='count'
                            stroke='var(--color-blue-600)'
                            fillOpacity={1}
                            fill='url(#colorCount)'
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Geographic Breakdown */}
            <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm min-w-0'>
                <h3 className='text-sm font-semibold text-gray-700 mb-6'>Countries</h3>
                <ResponsiveContainer width='99%' height={300}>
                    <PieChart>
                        <Pie
                            data={metrics.topCountries}
                            cx='50%'
                            cy='45%'
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey='count'
                            nameKey='name'
                            isAnimationActive={false}
                        >
                            {metrics.topCountries.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--color-white)',
                                borderColor: 'var(--color-gray-200)',
                                borderRadius: '8px'
                            }}
                        />
                        <Legend
                            verticalAlign='bottom'
                            iconType='circle'
                            wrapperStyle={{ paddingTop: '20px', fontSize: '11px' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Linguistic Breakdown */}
            <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm min-w-0'>
                <h3 className='text-sm font-semibold text-gray-700 mb-6'>Top Languages</h3>
                <ResponsiveContainer width='99%' height={300}>
                    <BarChart
                        data={metrics.topLanguages}
                        layout='vertical'
                        margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray='3 3' horizontal={true} vertical={false} stroke='var(--color-gray-200)' />
                        <XAxis type='number' hide />
                        <YAxis
                            type='category'
                            dataKey='name'
                            tick={{ fill: 'var(--color-gray-600)', fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                            width={80}
                        />
                        <Tooltip
                            cursor={{ fill: 'var(--color-gray-100)' }}
                            contentStyle={{
                                backgroundColor: 'var(--color-white)',
                                borderColor: 'var(--color-gray-200)',
                                borderRadius: '8px'
                            }}
                        />
                        <Bar
                            name='Count'
                            dataKey='count'
                            fill='var(--color-emerald-500)'
                            radius={[0, 4, 4, 0]}
                            barSize={20}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
