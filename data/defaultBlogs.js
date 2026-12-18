const initialBlogPosts = [
  {
    slug: '5-ways-to-keep-your-car-looking-freshly-detailed',
    title: '5 ways to keep your car looking freshly detailed between visits',
    category: 'Care Tips',
    readTime: '6 min read',
    publishedAt: 'December 10, 2026',
    featured: true,
    image:
      'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1400&q=85',
    author: {
      name: 'Tariq Hasan',
      role: 'Lead Detailing Specialist',
      initials: 'TH',
    },
    excerpt:
      'Small habits make a big difference. These quick routines help protect paint, preserve interior surfaces, and extend the life of professional detailing.',
    intro:
      'That mirror-like showroom finish after a professional studio detail does not have to fade in a week. With a few simple weekly habits and the right microfiber tools, you can keep road dust, water spots, and cabin grime from building up between full studio visits.',
    sections: [
      {
        heading: '1. Use the two-bucket method or pH-neutral snow foam',
        body: 'Automatic bristle washes and household dish soap strip away protective wax and leave fine swirl marks in your clear coat. Always rinse loose dust off first, then wash with a dedicated pH-neutral car shampoo and separate rinse bucket.',
        tip: 'Keep a plush 500+ GSM microfiber drying towel in your trunk to pat water dry instead of dragging dirty rags across the paint.',
      },
      {
        heading: '2. Remove bird droppings and tree sap immediately',
        body: 'Bird droppings and tree resin are acidic and can etch into clear coat within hours under strong sunlight. Carry a small bottle of quick detailer spray and a clean microfiber cloth so you can soften and lift spots gently.',
      },
      {
        heading: '3. Wipe high-touch cabin surfaces weekly',
        body: 'Steering wheels, gear selectors, and door armrests collect skin oils and dust fast. A quick weekly wipe with an alcohol-free interior cleaner keeps leather matte and prevents dashboard plastics from fading.',
      },
      {
        heading: '4. Park strategically and protect tires',
        body: 'Whenever possible, park away from dripping AC pipes, construction dust, and direct midday sun. Applying a water-based tire dressing every two weeks prevents rubber browning and keeps wheels looking crisp.',
      },
      {
        heading: '5. Schedule maintenance washes every 2–3 weeks',
        body: 'Even the best at-home rinse misses brake dust buildup and undercarriage road film. A scheduled studio maintenance wash resets your paint protection and keeps contaminants from bonding.',
      },
    ],
    keyTakeaways: [
      'Never use household detergents on automotive clear coat.',
      'Clean acidic spots like bird droppings the same day.',
      'Use separate microfiber towels for paint, glass, and wheels.',
    ],
    recommendedServiceSlug: 'premium-full-wash',
    isPublished: true,
  },
  {
    slug: 'why-ceramic-coating-is-worth-it-for-daily-drivers',
    title: 'Why ceramic coating is worth it for daily drivers',
    category: 'Protection',
    readTime: '4 min read',
    publishedAt: 'December 6, 2026',
    featured: false,
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
    author: {
      name: 'Nabil Karim',
      role: 'Paint Protection Technician',
      initials: 'NK',
    },
    excerpt:
      'A practical look at how ceramic coating helps with deep gloss, hydrophobic water behavior, and long-term UV protection in city traffic.',
    intro:
      'Many car owners think ceramic coating is only for exotic weekend supercars. In reality, daily commuters facing heavy city dust, monsoon rain, harsh UV rays, and frequent washing benefit the most from a bonded SiO2 ceramic shield.',
    sections: [
      {
        heading: 'Hydrophobic self-cleaning behavior',
        body: 'Ceramic coating dramatically lowers surface tension on your paint. Rainwater and muddy road spray bead up and roll off instead of clinging to panels, making routine washes twice as fast.',
        tip: 'Pair ceramic coating with a dedicated silica wash every 2 weeks to keep the water-beading effect razor sharp.',
      },
      {
        heading: 'Protection against UV oxidation and chemical stains',
        body: 'Tropical sun fades unprotected paint and clouds headlights over time. A professional ceramic layer acts as a sacrificial UV filter while resisting acid rain, road tar, and mild wash chemicals.',
      },
      {
        heading: 'Long-term value over frequent waxing',
        body: 'Traditional carnauba wax wears off in 4 to 6 weeks under heat and rain. A studio-applied ceramic coating lasts years, saving repeated waxing costs and preserving resale gloss.',
      },
    ],
    keyTakeaways: [
      'Hydrophobic coating cuts washing time and water-spot buildup.',
      'Blocks UV fading and harsh urban pollution fallout.',
      'Outlasts traditional wax by years with minimal upkeep.',
    ],
    recommendedServiceSlug: 'ceramic-coating',
    isPublished: true,
  },
  {
    slug: 'interior-cleaning-mistakes-that-quietly-damage-your-car',
    title: 'Interior cleaning mistakes that quietly damage your car',
    category: 'Interior Care',
    readTime: '5 min read',
    publishedAt: 'December 2, 2026',
    featured: false,
    image:
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
    author: {
      name: 'Sadia Rahman',
      role: 'Interior Care Lead',
      initials: 'SR',
    },
    excerpt:
      'Learn which common products and habits can crack leather, haze infotainment screens, and leave sticky residue on cabin trim.',
    intro:
      'Interior detailing requires completely different chemistry from exterior washing. Using harsh household glass sprays or greasy silicone dressings can permanently discolor dashboards, dry out leather stitching, and damage anti-glare touchscreens.',
    sections: [
      {
        heading: 'Avoid ammonia cleaners on tinted glass and screens',
        body: 'Standard household glass cleaners contain ammonia, which breaks down aftermarket window tint film and strips the anti-reflective coating off modern LCD/OLED infotainment displays.',
      },
      {
        heading: 'Skip overly glossy dashboard silicone sprays',
        body: 'Greasy shine sprays attract airborne dust like a magnet and create dangerous windshield glare during sunny afternoon drives. Always choose a UV-blocking matte interior protectant.',
        tip: 'Spray cleaner directly onto your microfiber applicator pad rather than onto dashboard buttons or vents.',
      },
      {
        heading: 'Never over-saturate fabric seats or headliners',
        body: 'Soaking seats with water without proper hot-water extraction traps moisture in the foam cushion, leading to musty odors, mold growth, and sagging headliner fabric.',
      },
    ],
    keyTakeaways: [
      'Always use ammonia-free cleaners on tinted windows and screens.',
      'Choose matte UV interior dressings over greasy shine sprays.',
      'Extract moisture thoroughly when deep-cleaning fabric upholstery.',
    ],
    recommendedServiceSlug: 'interior-vacuum-cleaning',
    isPublished: true,
  },
  {
    slug: 'how-often-should-you-wash-your-vehicle-in-summer',
    title: 'How often should you wash your vehicle in hot weather?',
    category: 'Maintenance',
    readTime: '3 min read',
    publishedAt: 'November 27, 2026',
    featured: false,
    image:
      'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1200&q=85',
    author: {
      name: 'Rafiq Ahmed',
      role: 'Operations Supervisor',
      initials: 'RA',
    },
    excerpt:
      'Heat, construction dust, and highway bug splatter all affect the ideal washing schedule. Here is a practical timetable.',
    intro:
      'High temperatures accelerate chemical reactions on vehicle paint. Dust baked onto warm panels or mineral-heavy water drying on hot hoods can leave stubborn water-spot rings that require machine polishing to remove.',
    sections: [
      {
        heading: 'Every 10–14 days for city commuters',
        body: 'If you drive daily through dusty urban streets or park outdoors, washing every two weeks prevents grit from embedding into window seals and wiper blades.',
      },
      {
        heading: 'Wash in the shade or early morning',
        body: 'Washing under scorching noon sun causes soap and rinse water to flash-dry before you can wipe it down, leaving mineral spots on dark paint and glass.',
        tip: 'Touch the hood with the back of your hand before spraying water—if it feels hot, wait 15 minutes in the shade.',
      },
    ],
    keyTakeaways: [
      'Wash every 10–14 days in dusty or hot weather.',
      'Always wash cool panels in shaded bays.',
      'Check wiper blades and rubber seals during every wash.',
    ],
    recommendedServiceSlug: 'basic-exterior-wash',
    isPublished: true,
  },
  {
    slug: 'fleet-detailing-keeping-business-vehicles-consistent',
    title: 'Fleet detailing: keeping business vehicles clean and consistent',
    category: 'Fleet Care',
    readTime: '7 min read',
    publishedAt: 'November 21, 2026',
    featured: false,
    image:
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85',
    author: {
      name: 'Tariq Hasan',
      role: 'Lead Detailing Specialist',
      initials: 'TH',
    },
    excerpt:
      'A repeatable maintenance schedule helps company sedans, SUVs, and delivery vans look professional and hold higher resale value.',
    intro:
      'For corporate fleets, ride-hailing partners, and executive transport teams, vehicle appearance directly reflects brand credibility. Yet ad-hoc washing often costs more and delivers inconsistent results.',
    sections: [
      {
        heading: 'Standardize interior sanitization and exterior resets',
        body: 'High-mileage fleet cars accumulate cabin odors, AC vent dust, and undercarriage grime quickly. Scheduling bi-weekly sanitization plus monthly engine and undercarriage washes keeps downtime predictable.',
      },
      {
        heading: 'Track per-vehicle service history digitally',
        body: 'Using a unified booking dashboard lets fleet managers monitor when each vehicle last received interior care, wax protection, or deep detailing—preventing surprise maintenance bills.',
        tip: 'Monthly subscription packages reduce per-wash costs by up to 25% compared to single walk-in bookings.',
      },
    ],
    keyTakeaways: [
      'Consistent cleaning protects fleet resale value and brand image.',
      'Bi-weekly sanitization keeps passenger cabins fresh.',
      'Monthly recurring plans simplify scheduling and lower per-unit cost.',
    ],
    recommendedServiceSlug: 'monthly-cleaning-subscription',
    isPublished: true,
  },
  {
    slug: 'headlight-restoration-and-night-visibility-guide',
    title: 'Cloudy headlights? How restoration boosts night driving safety',
    category: 'Care Tips',
    readTime: '4 min read',
    publishedAt: 'November 14, 2026',
    featured: false,
    image:
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
    author: {
      name: 'Nabil Karim',
      role: 'Paint Protection Technician',
      initials: 'NK',
    },
    excerpt:
      'Yellowed polycarbonate lenses can cut headlight brightness by over 50%. Learn how multi-stage polishing restores crystal clarity.',
    intro:
      'Modern car headlights use durable polycarbonate plastic coated with a factory UV barrier. After years of sun exposure, that barrier oxidizes and turns cloudy yellow—scattering beam output and reducing nighttime visibility.',
    sections: [
      {
        heading: 'Why toothpaste DIY hacks fade quickly',
        body: 'Toothpaste only lightly abrades the top haze without sealing the exposed plastic. Without a proper UV clear coat afterward, lenses turn yellow again within weeks.',
      },
      {
        heading: 'Studio wet-sanding + UV sealant',
        body: 'Professional restoration removes dead oxidation via progressive wet-sanding, machine-polishes the lens to optical clarity, and locks it in with a durable UV ceramic sealant.',
        tip: 'Restoring headlights costs a fraction of replacing an entire OEM LED/HID assembly.',
      },
    ],
    keyTakeaways: [
      'Oxidized lenses severely reduce nighttime beam distance.',
      'Proper UV sealing is essential after polishing.',
      'Takes under 40 minutes at our studio.',
    ],
    recommendedServiceSlug: 'headlight-restoration',
    isPublished: true,
  },
];

module.exports = { initialBlogPosts };
