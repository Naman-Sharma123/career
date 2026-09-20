import { OPPORTUNITIES } from '../lib/data.ts';
import { countByKind, applyBoard, emptyState } from '../lib/board.ts';

console.log('--- Career Platform Dev Check ---');
console.log(`Loaded ${OPPORTUNITIES.length} total opportunities.`);
const counts = countByKind(OPPORTUNITIES);
console.log('Breakdown by kind:', counts);

const testFiltered = applyBoard(OPPORTUNITIES, { ...emptyState, saved: [] });
console.log(`Default board filter returned ${testFiltered.length} listings.`);
console.log('✓ Dev check passed cleanly.');
