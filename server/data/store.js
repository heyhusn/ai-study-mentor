import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedData } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

let state = null;

/**
 * Older db.json files were saved before mentors could upload gigs with photos.
 * Fill in the missing gig fields (photos, category, description) without touching
 * anything the user already changed.
 */
function migrate(db) {
  let changed = false;

  if (!db.currentMentorId) {
    db.currentMentorId = seedData.currentMentorId;
    changed = true;
  }

  const seedById = new Map(seedData.mentors.map((m) => [m.id, m]));
  for (const mentor of db.mentors || []) {
    const seedMentor = seedById.get(mentor.id);

    if (mentor.avatarImage === undefined) {
      mentor.avatarImage = seedMentor ? seedMentor.avatarImage : '';
      changed = true;
    }

    for (const service of mentor.services || []) {
      const seedService = seedMentor?.services?.find((s) => s.id === service.id);
      if (!Array.isArray(service.images) || service.images.length === 0) {
        service.images = seedService?.images || ['/images/gigs/default-1.jpg'];
        changed = true;
      }
      if (!service.category) {
        service.category = seedService?.category || 'Profile Strategy';
        changed = true;
      }
      if (!service.description) {
        service.description = seedService?.description || `One-on-one guidance session with ${mentor.name}.`;
        changed = true;
      }
    }
  }

  if (changed) saveDb();
}

export function getDb() {
  if (state) return state;
  if (fs.existsSync(DB_PATH)) {
    try {
      state = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
      migrate(state);
      return state;
    } catch {
      // Fallback to seed if corrupted
      state = null;
    }
  }
  state = structuredClone(seedData);
  saveDb();
  return state;
}

export function saveDb() {
  if (!state) return;
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf8');
}

export function resetDb() {
  state = structuredClone(seedData);
  saveDb();
  return state;
}
