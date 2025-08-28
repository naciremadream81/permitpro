import { useState, useCallback, useRef } from 'react';

/**
 * Custom hook for managing API calls with loading states and error handling
 * @param {Function} apiFunction - The API function to call
 * @param {Object} options - Configuration options
 * @returns {Object} Object containing data, loading state, error, and execute function
 */
export const useApi = (apiFunction, options = {}) => {
  const {
    initialData = null,
    onSuccess,
    onError,
    cacheKey = null,
    cacheTime = 5 * 60 * 1000, // 5 minutes
  } = options;

  // Ensure initialData is safe for arrays
  const safeInitialData = Array.isArray(initialData) ? initialData : null;
  
  const [data, setData] = useState(safeInitialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const cacheRef = useRef(new Map());
  const abortControllerRef = useRef(null);

  /**
   * Execute the API call
   * @param {...any} args - Arguments to pass to the API function
   * @returns {Promise} Promise that resolves with the result
   */
  const execute = useCallback(async (...args) => {
    // Check cache first if cacheKey is provided
    if (cacheKey && cacheRef.current.has(cacheKey)) {
      const cached = cacheRef.current.get(cacheKey);
      if (Date.now() - cached.timestamp < cacheTime) {
        setData(cached.data);
        return cached.data;
      }
      cacheRef.current.delete(cacheKey);
    }

    // Cancel previous request if it's still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      const result = await apiFunction(...args);

      // Ensure result is safe for arrays
      const safeResult = Array.isArray(result) ? result : result;
      setData(safeResult);
      
      // Cache the result if cacheKey is provided
      if (cacheKey) {
        cacheRef.current.set(cacheKey, {
          data: safeResult,
          timestamp: Date.now(),
        });
      }

      if (onSuccess) {
        onSuccess(safeResult);
      }

      return safeResult;
    } catch (err) {
      // Don't set error if request was aborted
      if (err.name !== 'AbortError') {
        const errorMessage = err.message || 'An error occurred';
        setError(errorMessage);
        
        if (onError) {
          onError(err);
        }
      }
      throw err;
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }, [apiFunction, cacheKey, cacheTime, onSuccess, onError]);

  /**
   * Clear cached data
   */
  const clearCache = useCallback(() => {
    if (cacheKey) {
      cacheRef.current.delete(cacheKey);
    }
  }, [cacheKey]);

  /**
   * Clear all cached data
   */
  const clearAllCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  /**
   * Reset the hook state
   */
  const reset = useCallback(() => {
    setData(initialData);
    setLoading(false);
    setError(null);
  }, [initialData]);

  /**
   * Manually set data (useful for optimistic updates)
   */
  const setDataManually = useCallback((newData) => {
    setData(newData);
    
    // Update cache if cacheKey is provided
    if (cacheKey) {
      cacheRef.current.set(cacheKey, {
        data: newData,
        timestamp: Date.now(),
      });
    }
  }, [cacheKey]);

  return {
    data,
    loading,
    error,
    execute,
    clearCache,
    clearAllCache,
    reset,
    setDataManually,
  };
};

/**
 * Hook for managing form submission with API calls
 * @param {Function} apiFunction - The API function to call on form submission
 * @param {Object} options - Configuration options
 * @returns {Object} Object containing form state and submit function
 */
export const useFormSubmit = (apiFunction, options = {}) => {
  const {
    onSuccess,
    onError,
    initialData = null,
  } = options;

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submit = useCallback(async (formData) => {
    try {
      setLoading(true);
      setError(null);

      const result = await apiFunction(formData);
      
      setData(result);
      
      if (onSuccess) {
        onSuccess(result);
      }

      return result;
    } catch (err) {
      const errorMessage = err.message || 'An error occurred';
      setError(errorMessage);
      
      if (onError) {
        onError(err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, onSuccess, onError]);

  const reset = useCallback(() => {
    setData(initialData);
    setLoading(false);
    setError(null);
  }, [initialData]);

  return {
    data,
    loading,
    error,
    submit,
    reset,
  };
};
