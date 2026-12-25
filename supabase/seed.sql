-- VELORA COLLECTION — Seed Data for Supabase PostgreSQL
-- All destinations and records are fictional concept sanctuaries.

insert into public.destinations (
  slug, name, region_label, coordinates_lat, coordinates_lng, climate, best_season,
  elevation_or_setting, headline, short_description, editorial_body, hero_image,
  secondary_image, property_types, highlights, is_featured, sort_order
) values
(
  'solmara', 'Solmara', 'Volcanic Cliff Archipelago · Fictional Concept', 37.2, 24.4,
  'Dry coastal sunlight, warm mineral sea breezes', 'April — October',
  'Basalt headland, 68m above calm cove',
  'Carved into warm stone where light lingers longest.',
  'A sun-bleached coastal sanctuary terraced into dark volcanic cliffs, designed around horizon-edge infinity pools and silent stone courtyards.',
  'Solmara imagines a retreat where architecture disappears into geology. Low-slung travertine pavilions trace the natural contour of a fictional basalt cape, oriented toward amber western horizons.',
  '/images/dest-solmara.jpg', '/images/terrace-pool.jpg',
  array['Cliffside Villas', 'Horizon Pavilions', 'Private Estate'],
  array['Private basalt sea-ladder cove', 'Subterranean thermal stone cistern', 'Open-fire coastal tasting terrace'],
  true, 1
),
(
  'kaelen', 'Kaelen', 'Mist Valley Highlands · Fictional Concept', -8.3, 115.2,
  'Lush highland air, drifting morning valley mist', 'May — November',
  'Emerald ridge, 540m above terraced canopy',
  'Suspended in quiet mist above ancient green ridges.',
  'Timber and limestone pavilions cantilevered over a deep tropical valley, tuned to birdsong, rain rituals, and slow highland living.',
  'Conceived as a meditation in elevation and restraint, Kaelen rises gently on slender bronze columns above a dense fictional rainforest canopy.',
  '/images/dest-kaelen.jpg', '/images/exp-private.jpg',
  array['Canopy Suites', 'Forest Pool Villas', 'Hilltop Residence'],
  array['Botanical sound-bath pavilion', 'Terraced spice garden foraging walks', 'Outdoor volcanic-stone soaking tubs'],
  true, 2
),
(
  'veyra', 'Veyra', 'Limestone Lagoon Atoll · Fictional Concept', 4.1, 73.5,
  'Luminous equatorial skies, glass-calm coral tides', 'November — April',
  'Sheltered limestone lagoon & white sandbar',
  'Still water, pale coral stone, and uninterrupted horizon.',
  'Overwater limestone residences arranged in gentle arcs across a tranquil fictional lagoon, uniting indoor serenity with open marine air.',
  'At Veyra, the boundary between architecture and tide dissolves. Disappearing bronze-framed glass walls frame mirror-flat dawn water.',
  '/images/dest-veyra.jpg', '/images/exp-nature.jpg',
  array['Lagoon Houses', 'Sandbar Villas', 'Atoll Sanctuary'],
  array['Guided dawn reef freediving sessions', 'Sandbar candlelit private dining', 'Marine conservation coral nursery'],
  true, 3
),
(
  'orenna', 'Orenna', 'Alpine Thermal Ridge · Fictional Concept', 46.7, 9.8,
  'Crisp pine air, steaming mineral thermal pools', 'Year-round',
  'Granite plateau, 1,720m overlooking pine valleys',
  'Warm granite, rising steam, and alpine stillness.',
  'A sculptural mountain retreat anchored in dark local slate and brushed bronze, built around geothermal outdoor pools overlooking quiet ridges.',
  'Orenna distills alpine hospitality to warmth, weight, and silence. Monolithic granite volumes anchor firmly into a fictional high-altitude ridge.',
  '/images/dest-orenna.jpg', '/images/exp-wellness.jpg',
  array['Thermal Suites', 'Ridge Residences', 'Chalet Pavilions'],
  array['Geothermal basalt infinity bathhouse', 'Wood-fired pine sauna rituals', 'High-altitude cellar & hearth table'],
  true, 4
)
on conflict (slug) do nothing;
