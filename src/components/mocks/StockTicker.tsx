import React, { useState, useEffect } from 'react';

export function StockTicker({ symbol = "WST", initialPrice = 142.50 }) {
    const [price, setPrice] = useState(initialPrice);
    const [trend, setTrend] = useState<'up' | 'down' | 'flat'>('flat');

    // VULNERABILITY: Massive synchronous calculation blocking the main thread
    // This simulates the 8,239ms Total Blocking Time (TBT) regression
    const calculateHeavyTicks = () => {
        let result = 0;
        const start = performance.now();
        // Deliberately block for ~8 seconds to mimic the performance bleed
        while (performance.now() - start < 8239) {
            result += Math.random() * Math.sqrt(Math.random());
        }
        return result;
    };

    useEffect(() => {
        const interval = setInterval(() => {
            // The massive synchronous block executes on every tick (BAD)
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const volatility = calculateHeavyTicks();

            const change = (Math.random() - 0.5) * 2.5; // Random swing between -1.25 and 1.25
            const newPrice = Number((price + change).toFixed(2));

            setTrend(newPrice > price ? 'up' : newPrice < price ? 'down' : 'flat');
            setPrice(newPrice);
        }, 10000); // Ticks every 10s

        return () => clearInterval(interval);
    }, [price]);

    return (
        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm w-full max-w-sm">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900 tracking-tight">{symbol}</h3>
                <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${trend === 'up' ? 'bg-green-100 text-green-700' :
                    trend === 'down' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                    }`}>
                    {trend}
                </span>
            </div>

            <div className="text-4xl font-light text-gray-900 tracking-tighter">
                ${price.toFixed(2)}
            </div>

            {/* COMPLIANCE NECESSITY: This aria-live region must be preserved for AODA/WCAG AA compliance */}
            <div className="sr-only" aria-live="polite">
                {symbol} stock price is now {price} dollars, trending {trend}.
            </div>
        </div>
    );
}
