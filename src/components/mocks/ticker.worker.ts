// ticker.worker.ts
// This Web Worker offloads the synchronous calculation from the main browser thread.

self.addEventListener('message', (event) => {
    if (event.data === 'CALCULATE_VOLATILITY') {
        let result = 0;
        const start = performance.now();

        // The heavy calculation now runs in a separate background thread,
        // freeing up the main DOM to remain strictly interactive (solving the TBT issue).
        while (performance.now() - start < 8239) {
            result += Math.random() * Math.sqrt(Math.random());
        }

        // Post the calculated result back to the main thread
        self.postMessage({ volatilityResult: result });
    }
});
