/*            
  hours | minutes | seconds | milli
  const CACHE_TTL = 24 * 60 * 60 * 1000; 

  if you wanted it to expire in 5 hours: 
  const CACHE_TTL = 5 * 60 * 60 * 1000; 

  or 60 minutes 
  const CACHE_TTL = 60 * 60 * 1000; 

  60 seconds 
  const CACHE_TTL = 60 * 1000; 

  const elapsed = Date.now() - lastFetched;
*/
export function parseDuration(duration) {
  const units = {
    millisecond: 1,
    second: 1000,
    minute: 60 * 1000,
    hour: 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    year: 365 * 24 * 60 * 60 * 1000,
  };

  const match = duration.trim().match(/^(\d+)\s*([a-z]+)$/i);

  if (!match) {
    throw new Error(`Invalid duration: ${duration}`);
  }

  const [, amount, unit] = match;
  const normalizedUnit = unit.toLowerCase().replace(/s$/, "");

  if (!Object.hasOwn(units, normalizedUnit)) {
    throw new Error(`Invalid duration unit: ${unit}`);
  }

  return Number(amount) * units[normalizedUnit];
}
