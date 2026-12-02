// Retry sample: retry policies and backoff strategies
// Usage: PUBG_API_KEY=your-key npm run retry

import { PubgApi, Retry, NoRetry, NoBackoff, ExponentialBackoff, isUp } from "@pubgkt/common";

const apiKey = process.env.PUBG_API_KEY;
if (!apiKey) {
    console.error("Usage: PUBG_API_KEY=your-key npm run retry");
    process.exit(1);
}

console.log("=== No retry (default) ===");
{
    const api = new PubgApi(apiKey, undefined, NoRetry.getInstance());
    console.log("API is up:", await isUp(api));
}

console.log("\n=== Retry with NoBackoff (immediate retries) ===");
{
    const api = new PubgApi(apiKey, undefined, new Retry(3, NoBackoff.getInstance()));
    console.log("API is up:", await isUp(api));
}

console.log("\n=== Retry with ExponentialBackoff and retryOn ===");
{
    // Server errors (5xx) are always retried; `retryOn` additionally decides for thrown errors.
    const retry = new Retry(
        5,
        new ExponentialBackoff(2.0, 500n, 30_000n, 200n),
        (error: Error) => {
            console.log(`Retrying after error: ${error.message}`);
            return true;
        },
    );
    const api = new PubgApi(apiKey, undefined, retry);
    console.log("API is up:", await isUp(api));
}
