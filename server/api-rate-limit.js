'use strict';

// Fixed upper bound protects small Render instances from unbounded per-IP maps.
function createApiRateLimiter({windowMs=60000, limit=180, maxBuckets=10000, pruneEvery=128, now=Date.now}={}) {
  const cleanLimit = Number.isSafeInteger(limit) && limit > 0 ? limit : 180;
  const buckets = new Map();
  let requests = 0;
  const limiter = (req,res,next) => {
    const time = now();
    if (++requests % pruneEvery === 0) {
      for (const [key, bucket] of buckets) {
        if (time - bucket.start >= windowMs) buckets.delete(key);
      }
    }
    const key = String(req.ip || 'unknown');
    let bucket = buckets.get(key);
    if (!bucket || time - bucket.start >= windowMs) {
      if (!bucket && buckets.size >= maxBuckets) {
        // An attack using many unique source IPs must not exhaust memory.
        return res.status(429).json({error:'طلبات كثيرة، حاول بعد قليل'});
      }
      bucket = {start:time,count:0};
      buckets.set(key,bucket);
    }
    bucket.count++;
    if (bucket.count > cleanLimit) return res.status(429).json({error:'طلبات كثيرة، حاول بعد قليل'});
    next();
  };
  limiter.bucketCount = () => buckets.size; // diagnostic for tests, never exposed via HTTP
  return limiter;
}
module.exports = {createApiRateLimiter};
