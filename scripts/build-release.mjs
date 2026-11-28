import { writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const builtAt = new Date().toISOString();
writeFileSync('.build-release.json', JSON.stringify({ id: `release-${randomUUID()}`, builtAt }) + '\n');
console.log('Prepared a unique build identity for safe application updates.');
