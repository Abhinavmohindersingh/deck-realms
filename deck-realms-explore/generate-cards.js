import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Supabase credentials not found');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const factions = ['hearts', 'diamonds', 'clubs', 'spades'];
const suits = ['♥', '♦', '♣', '♠'];
const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const powerMap = {
    'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
    '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13
};

function generateRandomLocation(centerLat, centerLng, radiusKm) {
    const angle = Math.random() * 2 * Math.PI;
    const distance = Math.sqrt(Math.random()) * radiusKm;

    const latOffset = (distance * Math.cos(angle)) / 111.32;
    const lngOffset = (distance * Math.sin(angle)) / (111.32 * Math.cos(centerLat * Math.PI / 180));

    return {
        latitude: centerLat + latOffset,
        longitude: centerLng + lngOffset
    };
}

function generateCard(centerLat, centerLng, radiusKm) {
    const factionIndex = Math.floor(Math.random() * factions.length);
    const value = values[Math.floor(Math.random() * values.length)];
    const location = generateRandomLocation(centerLat, centerLng, radiusKm);

    return {
        faction: factions[factionIndex],
        suit: suits[factionIndex],
        value: value,
        power: powerMap[value],
        latitude: location.latitude,
        longitude: location.longitude,
        is_collected: false
    };
}

async function generateCards(count, centerLat = 40.7128, centerLng = -74.0060, radiusKm = 50) {
    console.log(`🎴 Generating ${count} cards centered at (${centerLat}, ${centerLng}) with ${radiusKm}km radius...`);

    const batchSize = 1000;
    const batches = Math.ceil(count / batchSize);
    let totalInserted = 0;

    for (let batch = 0; batch < batches; batch++) {
        const cardsInBatch = Math.min(batchSize, count - totalInserted);
        const cards = [];

        for (let i = 0; i < cardsInBatch; i++) {
            cards.push(generateCard(centerLat, centerLng, radiusKm));
        }

        const { data, error } = await supabase
            .from('cards')
            .insert(cards)
            .select('id');

        if (error) {
            console.error(`❌ Error inserting batch ${batch + 1}:`, error);
            throw error;
        }

        totalInserted += cardsInBatch;
        console.log(`✅ Batch ${batch + 1}/${batches} complete - ${totalInserted}/${count} cards generated`);
    }

    console.log(`🎉 Successfully generated and saved ${totalInserted} cards!`);

    const { count: finalCount } = await supabase
        .from('cards')
        .select('*', { count: 'exact', head: true });

    console.log(`📊 Total cards in database: ${finalCount}`);

    const factionCounts = {};
    for (const faction of factions) {
        const { count: fCount } = await supabase
            .from('cards')
            .select('*', { count: 'exact', head: true })
            .eq('faction', faction);
        factionCounts[faction] = fCount;
    }

    console.log('\n📈 Cards by faction:');
    for (const [faction, count] of Object.entries(factionCounts)) {
        console.log(`   ${suits[factions.indexOf(faction)]} ${faction}: ${count} cards`);
    }

    return totalInserted;
}

generateCards(10000)
    .then(() => {
        console.log('\n✅ Card generation complete!');
        process.exit(0);
    })
    .catch(error => {
        console.error('\n❌ Error generating cards:', error);
        process.exit(1);
    });
