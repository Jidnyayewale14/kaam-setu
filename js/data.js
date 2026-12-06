/**
 * KAAM-SETU Rich Realistic Dataset
 * 6 Cities x 22 Workers = 132 Verified Skilled Workers, Real Photographs, Customer DB & Appointments.
 */

export const TRADE_CATEGORIES = [
  { id: 'Mason & Civil', label: 'Masonry & Civil Work', countLabel: 'Brickwork, Plaster, RCC, Stone' },
  { id: 'Carpenter', label: 'Carpentry & Furniture', countLabel: 'Teak Wardrobes, Modular, Doors' },
  { id: 'Electrician', label: 'Electrical & Wiring', countLabel: '3-Phase DB, Concealed, Inverter' },
  { id: 'Plumber & Tiling', label: 'Plumbing & Tile Setting', countLabel: 'CPVC, Concealed Tanks, Granite' },
  { id: 'Painter', label: 'Painting & Waterproofing', countLabel: 'Putty, Texture, Terrace Coat' },
  { id: 'Welder & Fabricator', label: 'Welding & Metalwork', countLabel: 'MS Gates, Grills, Sheds, SS Rail' },
  { id: 'POP & Ceiling', label: 'POP & False Ceiling', countLabel: 'Gypsum Board, Cove, Cornices' },
  { id: 'Construction Helper', label: 'Site Helper & General', countLabel: 'Curing, Bar Bending Assist, Shifting' }
];

export const CITIES_CONFIG = [
  {
    city: 'Pune',
    code: 'PNQ',
    languages: ['Marathi', 'Hindi', 'Basic English'],
    localities: [
      ['Kothrud', '411038'], ['Baner', '411045'], ['Hadapsar', '411028'], ['Wakad', '411057'],
      ['Viman Nagar', '411014'], ['Aundh', '411007'], ['Kharadi', '411014'], ['Karve Nagar', '411052'],
      ['Bavdhan', '411021'], ['Pimpri', '411018'], ['Sinhagad Road', '411051']
    ]
  },
  {
    city: 'Mumbai',
    code: 'BOM',
    languages: ['Marathi', 'Hindi', 'English'],
    localities: [
      ['Andheri West', '400053'], ['Thane West', '400601'], ['Powai', '400076'], ['Dadar', '400014'],
      ['Borivali', '400092'], ['Chembur', '400071'], ['Bandra East', '400051'], ['Mulund', '400080'],
      ['Malad West', '400064'], ['Goregaon', '400062'], ['Ghatkopar', '400077']
    ]
  },
  {
    city: 'Nagpur',
    code: 'NGP',
    languages: ['Marathi', 'Hindi'],
    localities: [
      ['Dharampeth', '440010'], ['Ramdaspeth', '440010'], ['Civil Lines', '440001'], ['Manish Nagar', '440015'],
      ['Sitabuldi', '440012'], ['Shivaji Nagar', '440010'], ['Pratap Nagar', '440022'], ['Trimurti Nagar', '440022'],
      ['Bajaj Nagar', '440010'], ['Wardha Road', '440025'], ['Laxmi Nagar', '440022']
    ]
  },
  {
    city: 'Jaipur',
    code: 'JAI',
    languages: ['Hindi', 'Rajasthani', 'Basic English'],
    localities: [
      ['Vaishali Nagar', '302021'], ['Malviya Nagar', '302017'], ['C-Scheme', '302001'], ['Mansarovar', '302020'],
      ['Jagatpura', '302017'], ['Raja Park', '302004'], ['Tonk Road', '302018'], ['Bani Park', '302016'],
      ['Sodala', '302006'], ['Vidhyadhar Nagar', '302039'], ['Shastri Nagar', '302016']
    ]
  },
  {
    city: 'Surat',
    code: 'SRT',
    languages: ['Gujarati', 'Hindi'],
    localities: [
      ['Adajan', '395009'], ['Vesu', '395007'], ['Pal Gam', '395009'], ['Piplod', '395007'],
      ['City Light', '395007'], ['Varachha', '395006'], ['Katargam', '395004'], ['Athwa Lines', '395001'],
      ['Althan', '395017'], ['Rander', '395005'], ['Dindoli', '394210']
    ]
  },
  {
    city: 'Bengaluru',
    code: 'BLR',
    languages: ['Kannada', 'Hindi', 'English'],
    localities: [
      ['Indiranagar', '560038'], ['Koramangala', '560034'], ['Whitefield', '560066'], ['Jayanagar', '560011'],
      ['HSR Layout', '560102'], ['Malleshwaram', '560003'], ['Yelahanka', '560064'], ['JP Nagar', '560078'],
      ['Banashankari', '560070'], ['Marathahalli', '560037'], ['Hebbal', '560024']
    ]
  }
];

const TRADE_MEDIA = {
  'Mason & Civil': {
    avatars: [
      'assets/images/worker-mason.jpg',
      'assets/images/real/p_extra_4.jpg',
      'assets/images/real/p_extra_5.jpg',
      'assets/images/real/p_worker_india_1.jpg',
      'assets/images/real/p_worker_india_3.jpg'
    ],
    afterImgs: [
      'assets/images/real/w_masonry_1.jpg',
      'assets/images/real/w_masonry_2.jpg',
      'assets/images/real/w_masonry_4.jpg'
    ],
    beforeImgs: ['assets/images/real/w_before_1.jpg', 'assets/images/real/w_before_2.jpg'],
    specialties: [
      'Exposed Brick Masonry, Stone Cladding & Waterproof Plastering',
      'Terrace Brick-Bat Coba Waterproofing & Structural RCC Repair',
      'Compound Wall Construction, Plinth Levelling & Kotah Paving'
    ],
    skills: ['Exposed Brick', 'Waterproof Plaster', 'PCC Flooring', 'Compound Wall', 'Stone Cladding', 'RCC Repair'],
    tools: ['Laser Line Level', 'Bosch Hammer Drill', 'Plumb Bob & Trowel Kit', 'Scaffolding Clamps'],
    materials: 'Wire-cut red clay bricks, OPC 53 cement, river sand mortar (1:4), integral waterproofing',
    baseRate: 1100
  },
  Carpenter: {
    avatars: [
      'assets/images/real/p_carpenter_4.jpg',
      'assets/images/real/p_carpenter_2.jpg',
      'assets/images/real/p_extra_5.jpg',
      'assets/images/real/p_worker_india_2.jpg'
    ],
    afterImgs: [
      'assets/images/real/w_carpentry_3.jpg',
      'assets/images/real/w_carpentry_1.jpg',
      'assets/images/real/w_carpentry_4.jpg'
    ],
    beforeImgs: ['assets/images/real/w_before_1.jpg'],
    specialties: [
      'Custom Teakwood Wardrobes, Modular Kitchens & Door Fitting',
      'BWR Marine Ply Joinery, Laminate Pressing & Soft-Close Hardware',
      'Solid Wood Dining Furniture, Mandir Units & Veneer Polishing'
    ],
    skills: ['Teakwood Furniture', 'Modular Kitchen', 'Hettich Soft-Close', 'Door Frame Fitting', 'Veneer Polishing', 'BWR Plywood'],
    tools: ['Makita Plunge Saw', 'Router & Edge Banding Kit', 'Cordless Impact Driver', 'Japanese Pull Saws'],
    materials: '19mm Gurjan BWR plywood, natural teak veneer, Hettich soft-close hinges, brass pulls',
    baseRate: 1250
  },
  Electrician: {
    avatars: [
      'assets/images/real/p_electrician_3.jpg',
      'assets/images/real/p_electrician_4.jpg',
      'assets/images/real/p_extra_12.jpg',
      'assets/images/real/p_extra_4.jpg'
    ],
    afterImgs: [
      'assets/images/project-electrical-after.jpg',
      'assets/images/real/w_electrical_3.jpg',
      'assets/images/real/w_electrical_4.jpg'
    ],
    beforeImgs: ['assets/images/real/p_electrician_1.jpg', 'assets/images/real/p_electrician_2.jpg'],
    specialties: [
      '3-Phase Distribution Boards, Concealed Wiring & Earthing Audit',
      'RCCB Safety Upgrades, Inverter Backup & Smart Home Switching',
      'Commercial Office Cabling, Load Balancing & Surge Protection'
    ],
    skills: ['3-Phase DB Dressing', 'RCCB/ELCB Safety', 'Inverter & UPS Wiring', 'Concealed Conduiting', 'Copper Earthing', 'Load Balancing'],
    tools: ['Fluke Digital Multimeter', 'Megger Insulation Tester', 'ELCB Trip Tester', 'Wall Chaser'],
    materials: 'FR-LSH copper cables, 12-way TPN DB, 30mA RCCB, Type-2 SPD & numbered ferrules',
    baseRate: 1100
  },
  'Plumber & Tiling': {
    avatars: [
      'assets/images/real/p_plumber_3.jpg',
      'assets/images/real/p_plumber_1.jpg',
      'assets/images/real/p_extra_5.jpg',
      'assets/images/real/p_extra_4.jpg',
      'assets/images/real/p_worker_india_1.jpg'
    ],
    afterImgs: [
      'assets/images/real/w_plumbing_1.jpg',
      'assets/images/real/w_plumbing_3.jpg'
    ],
    beforeImgs: ['assets/images/project-bathroom-before.jpg'],
    specialties: [
      'Concealed CPVC Plumbing, Hydro-Testing & Bathroom Tiling',
      'Wall-Hung WC Concealed Cisterns, Diverters & Epoxy Grouting',
      'Solar Water Heater Piping, Kitchen Sink Lines & Granite Counter'
    ],
    skills: ['CPVC Concealed Lines', 'Pressure Testing', 'Bathroom Waterproofing', 'Vitrified Tile Setting', 'Epoxy Grouting', 'Solar Heater Piping'],
    tools: ['Hydro-Pressure Pump Tester', 'Wet Tile Cutter', 'Level Spacers', 'PPR Fusion Welder'],
    materials: 'Astral CPVC SDR-11 pipes, concealed diverter, 2-coat epoxy waterproofing, matte vitrified tiles',
    baseRate: 1180
  },
  Painter: {
    avatars: [
      'assets/images/real/p_extra_7.jpg',
      'assets/images/real/p_extra_10.jpg',
      'assets/images/real/p_painter_1.jpg',
      'assets/images/real/p_painter_2.jpg',
      'assets/images/real/p_painter_3.jpg'
    ],
    afterImgs: [
      'assets/images/real/w_painting_3.jpg',
      'assets/images/real/w_painting_4.jpg',
      'assets/images/real/w_painting_2.jpg'
    ],
    beforeImgs: ['assets/images/real/w_painting_1.jpg', 'assets/images/real/w_before_1.jpg'],
    specialties: [
      'Damp-Wall Treatment, Birla Putty Levelling & Interior Texture',
      'Exterior Weatherproof Elastomeric Coating & Crack Filling',
      'Wood Melamine Polish, Metal Enamel & Clean Furniture Masking'
    ],
    skills: ['Damp-Guard Treatment', '2-Coat Wall Putty', 'Royale Emulsion', 'Texture Walls', 'Wood Enamel', 'Clean Masking'],
    tools: ['Dustless Wall Sander', 'Airless Spray Roller', 'Moisture Meter', 'Drop Cloths & Masking'],
    materials: 'Crystalline damp-block primer, JK wall putty, low-VOC matte emulsion & masking films',
    baseRate: 950
  },
  'Welder & Fabricator': {
    avatars: [
      'assets/images/real/p_welder_1.jpg',
      'assets/images/real/p_welder_2.jpg',
      'assets/images/real/p_extra_8.jpg',
      'assets/images/real/p_extra_9.jpg'
    ],
    afterImgs: [
      'assets/images/real/w_gate_2.jpg',
      'assets/images/real/w_gate_1.jpg',
      'assets/images/real/w_gate_3.jpg',
      'assets/images/real/w_welding_1.jpg'
    ],
    beforeImgs: ['assets/images/real/w_welding_2.jpg'],
    specialties: [
      'Heavy MS Compound Gates, Window Safety Grills & Terrace Sheds',
      'SS 304 Balcony Railings, Staircase Handrails & Loft Frames',
      'Polycarbonate Roofing Trusses & Anti-Rust Epoxy Finishing'
    ],
    skills: ['MS Sliding Gates', 'Laser-Cut Panels', 'SS 304 Railings', 'Polycarbonate Roofing', 'Structural Trusses', 'Anti-Rust Primer'],
    tools: ['Inverter ARC & MIG Welder', '14-inch Chop Saw', 'Laser Alignment', 'Epoxy Red-Oxide Sprayer'],
    materials: '14-gauge MS box section, bearing pivot hinges, zinc-phosphate anti-rust primer & PU coat',
    baseRate: 1350
  },
  'POP & Ceiling': {
    avatars: [
      'assets/images/real/p_painter_2.jpg',
      'assets/images/real/p_extra_5.jpg',
      'assets/images/real/p_extra_4.jpg',
      'assets/images/real/p_extra_11.jpg'
    ],
    afterImgs: [
      'assets/images/real/w_ceil_1.jpg',
      'assets/images/real/w_ceil_2.jpg',
      'assets/images/real/w_ceiling_1.jpg',
      'assets/images/real/w_ceiling_2.jpg',
      'assets/images/real/w_ceiling_3.jpg'
    ],
    beforeImgs: ['assets/images/real/w_before_1.jpg'],
    specialties: [
      'Gypsum Board False Ceilings, Cove Lighting & Acoustic Partitions',
      'POP Punning, Corner Mouldings & Curtain Pelmet Framing',
      'Moisture-Resistant Bathroom Ceilings & Recessed Profile Lights'
    ],
    skills: ['Gypsum False Ceiling', 'LED Cove Profiles', 'POP Punning', 'Drywall Partitions', 'Curtain Pelmets'],
    tools: ['Rotary Laser Level', 'Gypsum Screw Gun', 'GI Channel Cutter'],
    materials: '12.5mm Gypboard, 0.55mm GI perimeter channels, fiber mesh tape & joint compound',
    baseRate: 1050
  },
  'Construction Helper': {
    avatars: [
      'assets/images/real/p_worker_india_3.jpg',
      'assets/images/real/p_extra_4.jpg',
      'assets/images/real/p_worker_india_2.jpg',
      'assets/images/real/p_extra_5.jpg'
    ],
    afterImgs: [
      'assets/images/real/w_before_2.jpg',
      'assets/images/real/w_masonry_2.jpg'
    ],
    beforeImgs: ['assets/images/real/w_before_1.jpg'],
    specialties: [
      'Site Curing, Steel Bar Bending Assist & Concrete Pour Support',
      'Material Shifting, Core Cutting Assist & Site Housekeeping',
      'Brick & Mortar Prep, Scaffolding Assist & Safety Compliance'
    ],
    skills: ['Concrete Mixing', 'Curing Assist', 'Bar Bending Assist', 'Material Shifting', 'PPE Safety Discipline'],
    tools: ['Safety Helmet & Steel-Toe Boots', 'Binding Wire Hook', 'Measuring Tape'],
    materials: 'M20 concrete, Fe550D rebar binding wire, curing hessian cloth',
    baseRate: 720
  }
};

const FIRST_NAMES = [
  'Ramesh', 'Suresh', 'Mahesh', 'Imran', 'Gurpreet', 'Sunita', 'Vikram', 'Prakash', 'Santosh', 'Deepak',
  'Rajesh', 'Anil', 'Kiran', 'Manoj', 'Ganesh', 'Nitin', 'Arjun', 'Rakesh', 'Harish', 'Vinod',
  'Kavita', 'Rekha', 'Farhan', 'Ashok', 'Yogesh', 'Sachin', 'Nilesh', 'Dinesh', 'Shankar', 'Pankaj',
  'Balaji', 'Siddharth', 'Lakshman', 'Pramod', 'Mukesh', 'Gaurav', 'Tushar', 'Sameer', 'Raju', 'Hemant',
  'Kishor', 'Baban', 'Dilip', 'Umesh', 'Swapnil', 'Chetan', 'Subhash', 'Narayan'
];

const LAST_NAMES = [
  'Kulkarni', 'Shaikh', 'Nair', 'Yadav', 'Devi', 'Jadhav', 'Gaikwad', 'Patil', 'Sharma', 'Verma',
  'Patel', 'Deshmukh', 'Chavan', 'Pawar', 'Gowda', 'Rathore', 'Solanki', 'Kamble', 'More', 'Bhosale',
  'Vishwakarma', 'Prajapati', 'Ansari', 'Singh', 'Shinde', 'Meshram', 'Sawant', 'Gawde', 'Salunkhe', 'Mali',
  'Sutar', 'Lohar', 'Kumbhar', 'Shelar', 'Sonawane', 'Nikam'
];

const CITY_TOTAL_WORKERS = {
  Pune: 22,
  Mumbai: 22,
  Nagpur: 22,
  Jaipur: 22,
  Surat: 22,
  Bengaluru: 22
};

const CITY_AVAIL_TODAY_QUOTA = {
  Pune: 8,
  Mumbai: 9,
  Nagpur: 6,
  Jaipur: 7,
  Surat: 6,
  Bengaluru: 8
};

const VERIFIED_AVATAR_POOL = [
  'assets/images/worker-mason.jpg',
  'assets/images/avatars/worker_001.jpg',
  'assets/images/avatars/worker_002.jpg',
  'assets/images/avatars/worker_003.jpg',
  'assets/images/avatars/worker_004.jpg',
  'assets/images/avatars/worker_005.jpg',
  'assets/images/real/p_mason_1.jpg',
  'assets/images/real/p_mason_2.jpg',
  'assets/images/real/p_mason_3.jpg',
  'assets/images/real/p_mason_4.jpg',
  'assets/images/real/p_carpenter_1.jpg',
  'assets/images/real/p_carpenter_2.jpg',
  'assets/images/real/p_carpenter_3.jpg',
  'assets/images/real/p_carpenter_4.jpg',
  'assets/images/real/p_electrician_1.jpg',
  'assets/images/real/p_electrician_2.jpg',
  'assets/images/real/p_electrician_3.jpg',
  'assets/images/real/p_electrician_4.jpg',
  'assets/images/real/p_plumber_1.jpg',
  'assets/images/real/p_plumber_3.jpg',
  'assets/images/real/p_painter_1.jpg',
  'assets/images/real/p_painter_2.jpg',
  'assets/images/real/p_painter_3.jpg',
  'assets/images/real/p_welder_1.jpg',
  'assets/images/real/p_welder_2.jpg',
  'assets/images/real/p_worker_india_1.jpg',
  'assets/images/real/p_worker_india_2.jpg',
  'assets/images/real/p_worker_india_3.jpg',
  'assets/images/real/p_extra_1.jpg',
  'assets/images/real/p_extra_2.jpg',
  'assets/images/real/p_extra_3.jpg',
  'assets/images/real/p_extra_4.jpg',
  'assets/images/real/p_extra_5.jpg',
  'assets/images/real/p_extra_6.jpg',
  'assets/images/real/p_extra_7.jpg',
  'assets/images/real/p_extra_8.jpg',
  'assets/images/real/p_extra_9.jpg',
  'assets/images/real/p_extra_10.jpg',
  'assets/images/real/p_extra_11.jpg',
  'assets/images/real/p_extra_12.jpg',
  'assets/images/real/p_extra_13.jpg'
];

const CLIENT_NAMES = [
  'Ananya Chitale', 'Siddharth Kulkarni', 'Meenakshi Rathore', 'Prasad Gokhale', 'Neha Shah',
  'Dr. Kavita Patwardhan', 'Vikramaditya Rao', 'Rohan Deshpande', 'Sanjay Bhosale', 'Aditi Joshi'
];

function buildAllWorkers() {
  const trades = TRADE_CATEGORIES.map((t) => t.id);
  const workers = [];
  const usedWorkerNames = new Set();

  function takeUniqueName(fSeed, lSeed) {
    let f = fSeed;
    let l = lSeed;
    for (let attempt = 0; attempt < 500; attempt++) {
      const candidate = `${FIRST_NAMES[f % FIRST_NAMES.length]} ${LAST_NAMES[l % LAST_NAMES.length]}`;
      if (!usedWorkerNames.has(candidate)) {
        usedWorkerNames.add(candidate);
        return candidate;
      }
      f += 1;
      if (attempt % FIRST_NAMES.length === 0) l += 1;
    }
    const fallback = `Craftsperson ${usedWorkerNames.size + 1}`;
    usedWorkerNames.add(fallback);
    return fallback;
  }

  // Pick verified portrait photos from disk (trade-specific first, cycling cleanly across pool)
  function takeVerifiedAvatar(index, tradeAvatars) {
    if (tradeAvatars && tradeAvatars.length > 0 && index < tradeAvatars.length) {
      return tradeAvatars[index];
    }
    return VERIFIED_AVATAR_POOL[index % VERIFIED_AVATAR_POOL.length];
  }

  // Hand-crafted flagship profiles first (covering featured workers)
  const flagship = [
    {
      id: 'KS-PNQ-2026-0418',
      name: 'Ramesh Kulkarni',
      trade: 'Mason & Civil',
      city: 'Pune',
      locality: 'Kothrud',
      pincode: '411038',
      experienceYears: 14,
      availability: 'Available Today',
      dailyRate: 1150,
      avatar: 'assets/images/worker-mason.jpg',
      beforeImg: 'assets/images/real/w_before_1.jpg',
      afterImg: 'assets/images/real/w_masonry_1.jpg',
      projectTitle: 'Independent Bungalow Courtyard Exposed-Brick & Plinth Wall'
    },
    {
      id: 'KS-JAI-2026-0731',
      name: 'Imran Shaikh',
      trade: 'Carpenter',
      city: 'Jaipur',
      locality: 'Vaishali Nagar',
      pincode: '302021',
      experienceYears: 11,
      availability: 'Available Today',
      dailyRate: 1300,
      avatar: 'assets/images/real/p_carpenter_4.jpg',
      beforeImg: 'assets/images/real/w_before_1.jpg',
      afterImg: 'assets/images/real/w_carpentry_3.jpg',
      projectTitle: 'Custom Solid Wood Kitchen Cabinetry & Wardrobe Joinery'
    },
    {
      id: 'KS-PNQ-2026-0904',
      name: 'Suresh Nair',
      trade: 'Electrician',
      city: 'Pune',
      locality: 'Wakad',
      pincode: '411057',
      experienceYears: 9,
      availability: 'Available This Week',
      dailyRate: 1100,
      avatar: 'assets/images/real/p_electrician_3.jpg',
      beforeImg: 'assets/images/real/p_electrician_1.jpg',
      afterImg: 'assets/images/project-electrical-after.jpg',
      projectTitle: '12-Way 3-Phase MCB Distribution Board Upgrade with RCCB & SPD'
    },
    {
      id: 'KS-SRT-2026-1122',
      name: 'Mahesh Yadav',
      trade: 'Plumber & Tiling',
      city: 'Surat',
      locality: 'Adajan',
      pincode: '395009',
      experienceYears: 10,
      availability: 'Available Today',
      dailyRate: 1200,
      avatar: 'assets/images/real/p_plumber_3.jpg',
      beforeImg: 'assets/images/project-bathroom-before.jpg',
      afterImg: 'assets/images/real/w_plumbing_1.jpg',
      projectTitle: 'Complete Bathroom Re-Piping, Waterproofing & Matte Tile Upgrade'
    },
    {
      id: 'KS-NGP-2026-0562',
      name: 'Sunita Devi',
      trade: 'Painter',
      city: 'Nagpur',
      locality: 'Dharampeth',
      pincode: '440010',
      experienceYears: 8,
      availability: 'Available Today',
      dailyRate: 950,
      avatar: 'assets/images/real/p_painter_1.jpg',
      beforeImg: 'assets/images/real/w_painting_1.jpg',
      afterImg: 'assets/images/real/w_painting_3.jpg',
      projectTitle: 'Damp-Wall Scraping, Putty Levelling & Interior Matte Finish'
    },
    {
      id: 'KS-BOM-2026-1290',
      name: 'Gurpreet Singh',
      trade: 'Welder & Fabricator',
      city: 'Mumbai',
      locality: 'Andheri West',
      pincode: '400053',
      experienceYears: 13,
      availability: 'Available This Week',
      dailyRate: 1400,
      avatar: 'assets/images/real/p_welder_1.jpg',
      beforeImg: 'assets/images/real/w_welding_2.jpg',
      afterImg: 'assets/images/real/w_gate_2.jpg',
      projectTitle: 'Custom Heavy Gauge Wrought-Iron & MS Main Entrance Gate'
    }
  ];

  flagship.forEach((f, idx) => {
    usedWorkerNames.add(f.name);
    const tm = TRADE_MEDIA[f.trade];
    const cCfg = CITIES_CONFIG.find((c) => c.city === f.city);
    workers.push({
      id: f.id,
      name: f.name,
      trade: f.trade,
      specialty: tm.specialties[0],
      city: f.city,
      locality: f.locality,
      pincode: f.pincode,
      serviceRadiusKm: 18 + (idx % 3) * 4,
      experienceYears: f.experienceYears,
      availability: f.availability,
      workTypes: ['Daily Wage', 'Turnkey Contract'],
      dailyRate: f.dailyRate,
      rateUnit: 'day',
      phone: `+91 9822${idx} 419${10 + idx}`,
      languages: cCfg.languages,
      toolsOwned: tm.tools,
      avatar: f.avatar,
      skills: tm.skills,
      verification: {
        kyc: true,
        eShramLinked: true,
        skillTested: true,
        contractorEndorsed: true,
        safetyPpe: true,
        verifiedSince: 'Jan 2025',
        eShramMasked: `UAN •••• ${4410 + idx * 137}`
      },
      rating: Number((4.8 + (idx % 2) * 0.1).toFixed(1)),
      criteriaRatings: { craftsmanship: 4.9, punctuality: 4.8, cleanliness: 4.8, fairPricing: 4.9 },
      completedJobsCount: 34 + idx * 6,
      bio: `Verified ${f.trade} craftsperson based in ${f.locality}, ${f.city} with ${f.experienceYears} years of site experience. Direct transparent rates without contractor middlemen.`,
      portfolio: [
        {
          id: `PRJ-${f.id.slice(-4)}-1`,
          title: f.projectTitle,
          category: f.trade,
          location: `${f.locality}, ${f.city}`,
          completedDate: 'Nov 2026',
          duration: `${4 + idx} days`,
          clientType: 'Homeowner',
          materials: tm.materials,
          description: `Executed complete ${f.trade.toLowerCase()} scope with laser alignment, clean finishing, and client sign-off.`,
          beforeImage: f.beforeImg,
          afterImage: f.afterImg,
          hasBeforeAfter: true,
          mediaType: 'photo',
          verifiedByClient: true,
          verifierName: CLIENT_NAMES[idx % CLIENT_NAMES.length]
        },
        {
          id: `PRJ-${f.id.slice(-4)}-2`,
          title: `${f.trade} Residential Upgrade (${f.city})`,
          category: f.trade,
          location: f.city,
          completedDate: 'Sep 2026',
          duration: '6 days',
          clientType: 'Housing Society',
          materials: tm.materials,
          description: `Verified quality work completed on schedule with full safety PPE compliance.`,
          beforeImage: '',
          afterImage: tm.afterImgs[(idx + 1) % tm.afterImgs.length],
          hasBeforeAfter: false,
          mediaType: 'photo',
          verifiedByClient: true,
          verifierName: CLIENT_NAMES[(idx + 3) % CLIENT_NAMES.length]
        }
      ],
      workHistory: [
        { period: 'Nov 2026', project: f.projectTitle, employer: `${CLIENT_NAMES[idx % CLIENT_NAMES.length]}, ${f.locality}`, role: `Lead ${f.trade}`, status: 'Client Confirmed' },
        { period: 'Aug 2026', project: `Residential Maintenance & Finishing`, employer: `Sahyadri Estates, ${f.city}`, role: f.trade, status: 'Contractor Endorsed' }
      ],
      reviews: [
        {
          author: CLIENT_NAMES[idx % CLIENT_NAMES.length],
          role: `Homeowner • ${f.locality}`,
          date: '18 Nov 2026',
          rating: 5.0,
          comment: `${f.name} arrived on time every day, kept the work area tidy, and delivered crisp finishing with zero hidden charges.`,
          verifiedJob: true
        }
      ]
    });
  });

  // Generate remaining workers so each of the 6 cities has 22 workers (132 total)
  // Each worker gets a strictly unique full name, verified profile photo on disk, and varied Available Today quota
  CITIES_CONFIG.forEach((cCfg, cIdx) => {
    const existingList = workers.filter((w) => w.city === cCfg.city);
    let availTodaySoFar = existingList.filter((w) => w.availability === 'Available Today').length;
    const targetTotal = CITY_TOTAL_WORKERS[cCfg.city] ?? 22;
    const targetToday = CITY_AVAIL_TODAY_QUOTA[cCfg.city] ?? 7;
    const needed = Math.max(0, targetTotal - existingList.length);

    for (let i = 0; i < needed; i++) {
      const seed = cIdx * 31 + i;
      const trade = trades[(seed + i) % trades.length];
      const tm = TRADE_MEDIA[trade];
      const [locality, pincode] = cCfg.localities[(i + cIdx) % cCfg.localities.length];
      const fullName = takeUniqueName(seed * 3 + i, seed * 5 + i * 2);
      const numCode = 2100 + cIdx * 100 + i;
      const id = `KS-${cCfg.code}-2026-${numCode}`;
      const exp = 3 + ((seed + i) % 15);

      let avail;
      if (availTodaySoFar < targetToday) {
        avail = 'Available Today';
        availTodaySoFar++;
      } else {
        avail = i % 2 === 0 ? 'Available This Week' : 'Currently on Site';
      }

      const dailyRate = tm.baseRate + (((seed + i) % 5) - 1) * 60;
      const rating = Number((4.5 + ((seed + i) % 5) * 0.1).toFixed(1));
      const jobsCount = 8 + ((seed * 3 + i * 4) % 48);

      const avatar = takeVerifiedAvatar(workers.length + i, tm.avatars);
      const afterImg = tm.afterImgs[(seed + i) % tm.afterImgs.length];
      const beforeImg = tm.beforeImgs[(seed + i) % tm.beforeImgs.length];
      const hasBA = i % 2 === 0;

      workers.push({
        id,
        name: fullName,
        trade,
        specialty: tm.specialties[(seed + i) % tm.specialties.length],
        city: cCfg.city,
        locality,
        pincode,
        serviceRadiusKm: 12 + ((seed + i) % 4) * 5,
        experienceYears: exp,
        availability: avail,
        workTypes: i % 2 === 0 ? ['Daily Wage', 'Turnkey Contract'] : ['Turnkey Contract', 'Per Sq.Ft Rate'],
        dailyRate,
        rateUnit: 'day',
        phone: `+91 9${7 + (cIdx % 3)}${String(10000000 + seed * 1397).slice(0, 8)}`,
        languages: cCfg.languages,
        toolsOwned: tm.tools.slice(0, 3),
        avatar,
        skills: tm.skills.slice(0, 4 + (i % 2)),
        verification: {
          kyc: true,
          eShramLinked: i % 4 !== 3,
          skillTested: i % 3 !== 2,
          contractorEndorsed: i % 2 === 0,
          safetyPpe: true,
          verifiedSince: i % 2 === 0 ? 'Mar 2025' : 'Aug 2025',
          eShramMasked: `UAN •••• ${3000 + numCode}`
        },
        rating,
        criteriaRatings: {
          craftsmanship: rating,
          punctuality: Number(Math.min(5, rating + 0.1).toFixed(1)),
          cleanliness: Number(Math.max(4.4, rating - 0.1).toFixed(1)),
          fairPricing: rating
        },
        completedJobsCount: jobsCount,
        bio: `${exp}-year experienced ${trade} serving ${locality} and nearby areas in ${cCfg.city}. Committed to neat workmanship, transparent pricing, and documented completion proof.`,
        portfolio: [
          {
            id: `PRJ-${numCode}-1`,
            title: `${trade} Site Project in ${locality}`,
            category: trade,
            location: `${locality}, ${cCfg.city}`,
            completedDate: i % 2 === 0 ? 'Oct 2026' : 'Nov 2026',
            duration: `${3 + (i % 7)} days`,
            clientType: i % 3 === 0 ? 'Contractor Site' : 'Homeowner',
            materials: tm.materials,
            description: `Completed ${trade.toLowerCase()} work in ${locality}, ${cCfg.city} with quality-checked materials and clean handover.`,
            beforeImage: hasBA ? beforeImg : '',
            afterImage: afterImg,
            hasBeforeAfter: hasBA,
            mediaType: 'photo',
            verifiedByClient: true,
            verifierName: CLIENT_NAMES[(seed + i) % CLIENT_NAMES.length]
          }
        ],
        workHistory: [
          {
            period: 'Oct 2026',
            project: `${trade} Assignment — ${locality}`,
            employer: `${CLIENT_NAMES[(seed + i) % CLIENT_NAMES.length]}, ${cCfg.city}`,
            role: trade,
            status: 'Client Confirmed'
          }
        ],
        reviews: [
          {
            author: CLIENT_NAMES[(seed + i) % CLIENT_NAMES.length],
            role: `Verified Client • ${locality}`,
            date: '22 Oct 2026',
            rating,
            comment: `Dependable ${trade.toLowerCase()} in ${locality}. Clear cost estimate upfront and timely completion.`,
            verifiedJob: true
          }
        ]
      });
    }
  });

  return workers;
}

export const SEED_WORKERS = buildAllWorkers();

const CUSTOMER_UNIQUE_NAMES = [
  'Ananya Chitale', 'Siddharth Kulkarni', 'Meera Gokhale', 'Raghavendra Rathore', 'Hitesh Patel',
  'Pallavi Deshpande', 'Abhishek Malhotra', 'Shruti Iyer', 'Nikhil Agarwal', 'Vandana Nair',
  'Devendra Fadnavisrao', 'Tanvi Paranjape', 'Karanjit Gill', 'Pooja Bhatia', 'Prashant Limaye',
  'Smita Patwardhan', 'Harshvardhan Joshi', 'Madhuri Kulkarni', 'Tarun Chatterjee', 'Sneha Menon',
  'Vivek Gokarn', 'Rutuja Sawant', 'Gautam Bansal', 'Nandini Rao', 'Aakash Tiwari',
  'Shalini Kapoor', 'Omkar Phadke', 'Bhavana Mehta', 'Yashwant Bhave', 'Divya Subramanian',
  'Sandeep Saxena', 'Kalyani Ranade', 'Rohan Vaze', 'Priti Kothari', 'Saurabh Gupte',
  'Aarti Choudhary', 'Mayank Singhal', 'Jagruti Modi', 'Nitin Tambe', 'Swati Deshmukh',
  'Kunal Karkhanis', 'Shweta Pradhan', 'Varun Sengupta', 'Minal Barve', 'Alok Srivastava'
];

const CUST_ACCOUNT_TYPES = [
  'Homeowner',
  'Civil Contractor',
  'Interior Designer / Architect',
  'Housing Society Secretary',
  'Commercial Facility Manager'
];

const CUST_MONTHS = ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'];

export const SEED_CUSTOMERS = CUSTOMER_UNIQUE_NAMES.map((fullName, idx) => {
  const cityObj = CITIES_CONFIG[idx % CITIES_CONFIG.length];
  const [locality] = cityObj.localities[idx % cityObj.localities.length];
  const slug = fullName.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.+|\.+$/g, '');
  return {
    id: `CUST-${1001 + idx}`,
    name: fullName,
    email: `${slug}@kaamsetu-client.in`,
    phone: `+91 98${String(20000000 + idx * 14729).slice(0, 8)}`,
    accountType: CUST_ACCOUNT_TYPES[idx % CUST_ACCOUNT_TYPES.length],
    city: cityObj.city,
    locality,
    verified: true,
    joinedAt: CUST_MONTHS[idx % CUST_MONTHS.length],
    bookingsCount: 1 + (idx % 6)
  };
});

export const SEED_APPOINTMENTS = [
  {
    id: 'APT-5001',
    customerId: 'CUST-1001',
    customerName: 'Ananya Chitale',
    customerPhone: '+91 98230 11209',
    workerId: 'KS-PNQ-2026-0418',
    workerName: 'Ramesh Kulkarni',
    workerTrade: 'Mason & Civil',
    date: '2026-12-09',
    timeSlot: '09:00 AM – 11:00 AM',
    siteAddress: 'Flat 4, Gulmohar Heights, Erandwane, Pune',
    serviceType: 'Terrace Waterproofing Inspection & Estimate',
    estimatedRate: '₹1,150 / day',
    status: 'Confirmed',
    createdAt: '05 Dec 2026'
  },
  {
    id: 'APT-5002',
    customerId: 'CUST-1003',
    customerName: 'Meera Gokhale',
    customerPhone: '+91 97650 88104',
    workerId: 'KS-BOM-2026-1290',
    workerName: 'Gurpreet Singh',
    workerTrade: 'Welder & Fabricator',
    date: '2026-12-10',
    timeSlot: '11:30 AM – 01:30 PM',
    siteAddress: 'Plot 19, Lokhandwala Complex, Andheri West, Mumbai',
    serviceType: 'Balcony MS Safety Grill Measurement',
    estimatedRate: '₹1,400 / day',
    status: 'Requested',
    createdAt: '06 Dec 2026'
  }
];

export const SEED_JOBS = [
  {
    id: 'JOB-2026-101',
    title: 'Compound Wall Waterproof Plaster & Brick Repair (45 ft)',
    trade: 'Mason & Civil',
    requiredSkills: ['Waterproof Plaster', 'Exposed Brick', 'Compound Wall'],
    city: 'Pune',
    locality: 'Baner Road',
    workType: 'Turnkey Contract',
    budgetMin: 18000,
    budgetMax: 24000,
    budgetUnit: 'project',
    duration: '6–8 days',
    urgency: 'Immediate',
    materialSupply: 'Materials Provided by Client',
    postedBy: 'Siddharth Kulkarni (Homeowner)',
    postedDate: '2 days ago',
    status: 'Open',
    description:
      'Need an experienced mason to strip damp plaster along a 45-foot front compound wall, apply waterproof chemical primer, and re-plaster with neat groove lines.',
    applications: [
      {
        id: 'APP-901',
        workerId: 'KS-PNQ-2026-0418',
        appliedAt: '1 day ago',
        proposedRate: '₹21,000 labour contract (3-person team)',
        note: 'Completed an identical compound damp-proofing and brick job in Bavdhan last month. Can visit Baner site tomorrow at 9 AM.',
        attachedProjectId: 'PRJ-0418-1',
        status: 'Shortlisted'
      }
    ]
  },
  {
    id: 'JOB-2026-102',
    title: '3BHK Flat Complete Electrical DB Upgrade & 14 LED Point Additions',
    trade: 'Electrician',
    requiredSkills: ['3-Phase DB Dressing', 'RCCB/ELCB Safety', 'Concealed Conduiting'],
    city: 'Pune',
    locality: 'Kothrud',
    workType: 'Daily Wage',
    budgetMin: 1050,
    budgetMax: 1250,
    budgetUnit: 'day',
    duration: '4 days',
    urgency: 'This Week',
    materialSupply: 'Materials Provided by Client',
    postedBy: 'Meera Gokhale (Interior Designer)',
    postedDate: '1 day ago',
    status: 'Open',
    description:
      'Looking for a licensed electrician for an occupied 3BHK renovation in Kothrud. Must test existing earthing and upgrade 8-way DB to 12-way with RCCB.',
    applications: []
  },
  {
    id: 'JOB-2026-103',
    title: 'Master Bedroom Sliding Wardrobe & Crockery Unit (BWR Ply)',
    trade: 'Carpenter',
    requiredSkills: ['Modular Kitchen', 'Hettich Soft-Close', 'BWR Plywood'],
    city: 'Jaipur',
    locality: 'Malviya Nagar',
    workType: 'Turnkey Contract',
    budgetMin: 32000,
    budgetMax: 38000,
    budgetUnit: 'project',
    duration: '12 days',
    urgency: 'This Week',
    materialSupply: 'With or Without Material',
    postedBy: 'Raghavendra Singh',
    postedDate: '3 days ago',
    status: 'Open',
    description:
      'Need a precision carpenter to fabricate a 7x8 ft sliding wardrobe and dining crockery cabinet. Drawings ready.',
    applications: []
  },
  {
    id: 'JOB-2026-104',
    title: '2BHK Damp-Wall Scraping, Putty & Royale Painting (1,150 sq.ft)',
    trade: 'Painter',
    requiredSkills: ['Damp-Guard Treatment', '2-Coat Wall Putty', 'Royale Emulsion'],
    city: 'Nagpur',
    locality: 'Shivaji Nagar',
    workType: 'Per Sq.Ft Contract',
    budgetMin: 22000,
    budgetMax: 27000,
    budgetUnit: 'project',
    duration: '7 days',
    urgency: 'Immediate',
    materialSupply: 'Materials Provided by Client',
    postedBy: 'Rohan Deshpande',
    postedDate: 'Today',
    status: 'Open',
    description:
      'Occupied flat painting; requires careful furniture masking, window-sill damp treatment, and low-odour matte emulsion finish.',
    applications: []
  },
  {
    id: 'JOB-2026-105',
    title: 'Terrace Weather-Shed MS Truss & Polycarbonate Roofing (220 sq.ft)',
    trade: 'Welder & Fabricator',
    requiredSkills: ['Polycarbonate Roofing', 'Structural Trusses', 'Anti-Rust Primer'],
    city: 'Mumbai',
    locality: 'Andheri West',
    workType: 'Turnkey Contract',
    budgetMin: 42000,
    budgetMax: 48000,
    budgetUnit: 'project',
    duration: '4 days',
    urgency: 'Planned',
    materialSupply: 'With Material',
    postedBy: 'Meera Gokhale',
    postedDate: '4 days ago',
    status: 'Open',
    description:
      'Need heavy-gauge MS pipe truss frame welded and anchored cleanly to terrace parapet without damaging terrace waterproofing.',
    applications: []
  },
  {
    id: 'JOB-2026-106',
    title: 'Bathroom Leak Fix, Diverter Fitting & Floor Tile Re-Grouting',
    trade: 'Plumber & Tiling',
    requiredSkills: ['CPVC Concealed Lines', 'Epoxy Grouting', 'Bathroom Waterproofing'],
    city: 'Surat',
    locality: 'Vesu',
    workType: 'Daily Wage',
    budgetMin: 1100,
    budgetMax: 1350,
    budgetUnit: 'day',
    duration: '3 days',
    urgency: 'Immediate',
    materialSupply: 'Materials Provided by Client',
    postedBy: 'Hitesh Patel',
    postedDate: '5 hours ago',
    status: 'Open',
    description:
      'Guest bathroom floor tiles need epoxy re-grouting and wall mixer cartridge replacement with proper leakage check.',
    applications: []
  },
  {
    id: 'JOB-2026-107',
    title: 'Living & Dining Gypsum False Ceiling with Cove Lighting (540 sq.ft)',
    trade: 'POP & Ceiling',
    requiredSkills: ['Gypsum False Ceiling', 'LED Cove Profiles', 'POP Punning'],
    city: 'Bengaluru',
    locality: 'Indiranagar',
    workType: 'Per Sq.Ft Rate',
    budgetMin: 36000,
    budgetMax: 44000,
    budgetUnit: 'project',
    duration: '6 days',
    urgency: 'This Week',
    materialSupply: 'With Material',
    postedBy: 'Vikramaditya Rao',
    postedDate: '1 day ago',
    status: 'Open',
    description:
      'Looking for false ceiling team using 0.55mm GI channels and Saint-Gobain Gypboard for an apartment living/dining area.',
    applications: []
  }
];
