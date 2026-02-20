import { useState, useEffect } from 'react';

/**
 * Custom hook to delay the update of a value until after a specified duration has elapsed.
 * Primarily used to throttle frequent state updates from user input to prevent redundant API requests.
 * @param value - The input value to be debounced.
 * @param delay - The duration in milliseconds to wait before updating the debounced value.
 * @returns The most recent value that has persisted longer than the specified delay.
 */
export function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}
