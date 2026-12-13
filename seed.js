const samples = [
  ["EVT-CON-001", "Midnight Frequencies", "concert", "An open-air night of deep house, live percussion and immersive light installations.", "Bandra Amphitheatre, Mumbai", 14, 1499, "photo-1470229722913-7c0e2dbbafd3"],
  ["EVT-CON-002", "The Wildflower Sessions", "concert", "An intimate acoustic set celebrating fresh voices in indie folk and alternative music.", "The Courtyard, Bengaluru", 22, 899, "photo-1501386761578-eac5c94b800a"],
  ["EVT-CON-003", "Sonic Bloom Festival", "concert", "A full-day festival of electronic artists, food trucks and a sunset headline set.", "Mahalaxmi Racecourse, Mumbai", 36, 2499, "photo-1459749411175-04bf5292ceea"],
  ["EVT-CON-004", "Jazz on the Terrace", "concert", "A candlelit evening with a live jazz quartet and city skyline views.", "Skyline Social, Pune", 44, 1199, "photo-1511192336575-5a79af67a629"],
  ["EVT-CON-005", "Indie River Festival", "concert", "Two stages of independent music beside the river, featuring emerging regional artists.", "Sabarmati Riverfront, Ahmedabad", 58, 1799, "photo-1506157786151-b8491531f063"],
  ["EVT-TEC-001", "Future Forward Summit", "conference", "Product leaders and founders explore practical AI, responsible design and the next wave of startups.", "Jio World Convention Centre, Mumbai", 18, 3499, "photo-1540575467063-178a50c2df87"],
  ["EVT-TEC-002", "Design Systems India", "conference", "A hands-on day for designers and engineers building consistent, accessible digital products.", "The Lalit Ashok, Bengaluru", 29, 2299, "photo-1515187029135-18ee286d815b"],
  ["EVT-TEC-003", "Climate Tech Connect", "conference", "Meet climate innovators, investors and researchers working on solutions for a resilient future.", "Hyatt Regency, Delhi", 47, 1899, "photo-1511578314322-379afb476865"],
  ["EVT-TEC-004", "Builders & Bytes", "conference", "A practical developer conference packed with workshops, demos and community-led talks.", "HITEX Exhibition Center, Hyderabad", 63, 1599, "photo-1505373877841-8d25f7d46678"],
  ["EVT-SPT-001", "City Lights Night Run", "sports", "A festive 10K run through closed city streets with music zones and a finisher's celebration.", "Marine Drive, Mumbai", 16, 799, "photo-1530549387789-4c1017266635"],
  ["EVT-SPT-002", "Champions League: Live Screening", "sports", "Watch the final on a giant outdoor screen with fan zones, food stalls and match-day energy.", "Phoenix Marketcity, Chennai", 25, 599, "photo-1522778119026-d647f0596c20"],
  ["EVT-SPT-003", "The Great City Cycle", "sports", "A friendly 25-kilometre ride through landmark streets, open to all experience levels.", "India Gate, New Delhi", 39, 499, "photo-1541625602330-2277f4c46182"],
  ["EVT-SPT-004", "IPL 2027 Cricket Match - Ahmedabad", "sports", "Experience IPL 2027 cricket at Ahmedabad's Narendra Modi Stadium. Match schedule and participating teams will be announced later.", "Narendra Modi Stadium, Ahmedabad", 119, 1499, "photo-1531415074968-036ba1b575da"],
  ["EVT-SPT-005", "IPL 2027 Cricket Match - Hyderabad", "sports", "Experience IPL 2027 cricket at the Rajiv Gandhi International Cricket Stadium in Uppal. Match schedule and participating teams will be announced later.", "Rajiv Gandhi International Cricket Stadium, Uppal, Hyderabad", 126, 1299, "photo-1540747913346-19e32dc3e97e"],
  ["EVT-THR-001", "A Midsummer Night's Dream", "theatre", "A spirited contemporary staging of Shakespeare's beloved comedy under the open sky.", "NCPA, Mumbai", 20, 1299, "photo-1503095396549-807759245b35"],
  ["EVT-THR-002", "The Last Monsoon", "theatre", "An original drama about memory, family and the changing landscapes of coastal India.", "Ranga Shankara, Bengaluru", 33, 899, "photo-1507676184212-d03ab07a01bf"],
  ["EVT-THR-003", "Laughing Matters", "theatre", "A sharp, fast-paced improv comedy night where the audience helps write the show.", "Canvas Laugh Club, Delhi", 51, 699, "photo-1585699324551-f6c309eedeca"],
  ["EVT-FOOD-001", "The Great Street Food Social", "food", "Discover regional favourites and modern street-food twists from 20 independent kitchens.", "Dilli Haat, New Delhi", 17, 499, "photo-1555939594-58d7cb561ad1"],
  ["EVT-FOOD-002", "Coffee & Conversations", "food", "Sample small-batch Indian coffees, meet local roasters and learn the art of a perfect pour.", "Blue Tokai Roastery, Bengaluru", 31, 399, "photo-1495474472287-4d71bcdd2085"],
  ["EVT-FOOD-003", "Monsoon Supper Club", "food", "A seasonal, chef-led tasting menu inspired by the flavours and produce of the Western Ghats.", "The Conservatory, Pune", 55, 1899, "photo-1414235077428-338989a2e8c0"],
  ["EVT-ART-001", "Art After Hours", "arts", "Explore a late-night gallery takeover with emerging artists, live drawing and music.", "NGMA, Bengaluru", 19, 650, "photo-1531058020387-3be344556be6"],
  ["EVT-ART-002", "Stories in Clay", "arts", "Meet local ceramic artists, try a beginner-friendly pottery session and take home your work.", "Studio Klay, Jaipur", 41, 950, "photo-1578749556568-bc2c40e68b61"],
  ["EVT-ART-003", "City Sketch Walk", "arts", "A guided urban sketching walk for curious beginners, with materials and refreshments included.", "Kala Ghoda, Mumbai", 68, 550, "photo-1513364776144-60967b0f800f"],
  ["EVT-WEL-001", "Sunrise by the Sea", "wellness", "Start the day with a guided beach yoga flow, breathwork and a nourishing breakfast.", "Versova Beach, Mumbai", 23, 750, "photo-1506126613408-eca07ce68773"]
];

export function seedSampleEvents(db) {
  const insert = db.prepare(`INSERT OR IGNORE INTO events
    (event_code,name,description,image_url,venue,category,starts_at,ticket_price,seats_available)
    VALUES(?,?,?,?,?,?,?,?,?)`);

  const seed = db.transaction(() => {
    for (const [code, name, category, description, venue, daysAhead, price, photo] of samples) {
      const startsAt = new Date();
      startsAt.setDate(startsAt.getDate() + daysAhead);
      startsAt.setUTCHours(18, 0, 0, 0);
      insert.run(
        code,
        name,
        description,
        `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1200&q=80`,
        venue,
        category,
        startsAt.toISOString(),
        price,
        150
      );
    }
  });

  seed();
}
