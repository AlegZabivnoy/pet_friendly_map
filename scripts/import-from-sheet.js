require('dotenv').config();
const pool = require('../api/db');

const SHEET_URL =
    'https://script.google.com/macros/s/AKfycbybL1xyzDHL6bIS_EABZXOzl4dlxWE1uGRPxgCeEQ22U_J5RtU3fKMTQ-k33K4RIpwd/exec';

function normalizeCategory(raw) {
    const s = String(raw ?? '').toLowerCase().trim();
    if (s.includes('cafe') || s.includes('кафе') || s.includes('кав')) return 'cafe';
    if (s.includes('rest') || s.includes('рест')) return 'restaurant';
    if (s.includes('park') || s.includes('парк') || s.includes('гай') || s.includes('сквер')) return 'park';
    if (s.includes('play') || s.includes('площ') || s.includes('майдан')) return 'playground';
    return null;
}

function toNumber(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = parseFloat(String(v).replace(',', '.').trim());
    return Number.isFinite(n) ? n : null;
}

async function main() {
    const res = await fetch(SHEET_URL);
    if (!res.ok) throw new Error(`Google Sheet ответил ${res.status}`);
    const rows = await res.json();

    let saved = 0;
    const skipped = [];

    for (const r of rows) {
        const name = String(r.name ?? '').trim();
        const lat = toNumber(r.latitude);
        const lng = toNumber(r.longitude);
        const category = normalizeCategory(r.category);

        if (!name || lat === null || lng === null || (lat === 0 && lng === 0) || !category) {
            skipped.push({ name, category: r.category, lat: r.latitude, lng: r.longitude });
            continue;
        }

        const rawImage = String(r.image_url ?? '').trim();
        const imageUrl = rawImage && !rawImage.includes('placeholder.com') ? rawImage : null;

        await pool.query(
            `INSERT INTO places
         (name, description, category, latitude, longitude, image_url, rating, source, source_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'google_sheet', $8)
       ON CONFLICT (source, source_id) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         category = EXCLUDED.category,
         latitude = EXCLUDED.latitude,
         longitude = EXCLUDED.longitude,
         image_url = EXCLUDED.image_url,
         rating = EXCLUDED.rating`,
            [name, r.description || null, category, lat, lng, imageUrl, toNumber(r.rating), String(r.id || name)]
        );
        saved++;
    }

    console.log(`Сохранено: ${saved}, пропущено: ${skipped.length}`);
    if (skipped.length) console.table(skipped);
    await pool.end();
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});