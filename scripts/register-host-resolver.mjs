/** Register the DSH host package fallback resolver using modern `node:module`. */
import { register } from 'node:module'
register('./host-resolver.mjs', import.meta.url)
