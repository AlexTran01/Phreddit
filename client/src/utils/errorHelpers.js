export function withErrorHandling(asyncFn, setError, fallback = 'Something went wrong.') {
  return async (...args) => {
    try {
      return await asyncFn(...args);
    } catch (err) {
      const data = err.response?.data;
      const serverMsg =
        (typeof data === 'object' && (data.error || data.message)) ||
        (typeof data === 'string' && data) ||
        fallback;
      setError(serverMsg);
    }
  };
}