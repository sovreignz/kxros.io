    const CONTENT_DATA = {
      films: [
        {
          "id": "changi-waterfall",
          "title": "Why Singapore’s Iconic Airport Waterfall Is Off‑Center",
          "category": "Infrastructure",
          "location": "Singapore",
          "layout": "featured",
          "image": "changi.webp",
          "excerpt": "Why did the designers of the world’s tallest indoor waterfall put it off‑center?",
          "youtube": "wlUyZf-wCWQ",
          "portrait": true
        },
        {
          "id": "invisible-ocean-highways",
          "title": "The Invisible Highways Crossing Our Oceans",
          "category": "Infrastructure",
          "location": "Global trade",
          "layout": "side-tall",
          "image": "shipping.webp",
          "excerpt": "Map the shipping lanes that carry global trade through a handful of narrow chokepoints.",
          "youtube": "myzbkyUOGRk",
          "portrait": true
        },
        {
          "id": "black-water-rivers",
          "title": "Why Is This Amazon River Black?",
          "category": "Geography",
          "location": "Manaus, Brazil",
          "layout": "half",
          "image": "amazon.webp",
          "excerpt": "See what happens when the dark Rio Negro runs into the muddy Solimões.",
          "youtube": "lVxV0qQhtlM",
          "portrait": true
        },
        {
          "id": "bangkok-hits-different",
          "title": "Bangkok Hits Different",
          "category": "Cities",
          "location": "Bangkok, Thailand",
          "layout": "half",
          "image": "bangkok.webp",
          "excerpt": "A street-level glimpse of Bangkok in fifteen seconds.",
          "youtube": "PS824jOmWfc",
          "portrait": true
        },
        {
          "id": "jungle-watershed",
          "title": "The Rainforest Makes Its Own Rain",
          "category": "Geography",
          "location": "Tropical watersheds",
          "layout": "third",
          "image": "jungle-watershed.webp",
          "excerpt": "Follow water from the river to the canopy and back into the clouds."
        },
        {
          "id": "turquoise-atoll",
          "title": "What Keeps a Lagoon Alive?",
          "category": "Geography",
          "location": "South Pacific reefs",
          "layout": "third",
          "image": "turquoise-atoll.webp",
          "excerpt": "The color changes mark reef, sand and open water. Follow the currents that connect them."
        },
        {
          "id": "deep-lava",
          "title": "Where the Earth Makes New Land",
          "category": "Geography",
          "location": "Volcanic landscapes",
          "layout": "third",
          "image": "deep-lava.webp",
          "excerpt": "Follow a lava flow as it branches, cools and becomes terrain."
        },
        {
          "id": "chinese-megabridge",
          "title": "How Do You Build Across a Gorge?",
          "category": "Infrastructure",
          "location": "Guizhou, China",
          "image": "chinese-megabridge.webp",
          "excerpt": "Follow the cables, piers and cliffside access roads behind a mountain megabridge.",
          "layout": "third"
        },
        {
          "id": "mountain-tunnel",
          "title": "The Mountain That Became a Railway",
          "category": "Infrastructure",
          "location": "Mountain rail corridors",
          "image": "mountain-tunnel.webp",
          "excerpt": "Trace how railway builders move rock, manage groundwater and line a tunnel beneath a mountain.",
          "layout": "third"
        },
        {
          "id": "offshore-wind",
          "title": "A Power Plant in the Open Ocean",
          "category": "Infrastructure",
          "location": "Offshore wind",
          "image": "offshore-wind.webp",
          "excerpt": "Follow the turbines, cables and maintenance vessels that turn offshore wind into electricity on land.",
          "layout": "third"
        },
        {
          "id": "chiang-mai-haze",
          "title": "Why Chiang Mai Disappears Behind Smoke",
          "category": "Geography",
          "location": "Northern Thailand",
          "layout": "half",
          "image": "chiang-mai-haze.webp",
          "excerpt": "Trace the haze from field to valley and ask what keeps it near the ground."
        },
        {
          "id": "rift-valley",
          "title": "Why East Africa Is Pulling Apart",
          "category": "Geography",
          "location": "East African Rift",
          "layout": "half",
          "image": "rift-valley.webp",
          "excerpt": "Read the lakes, escarpments and volcanoes that mark a continent pulling apart."
        }
      ],

      domains: [
        {
          num: '01',
          name: 'Earth & Geography',
          coord: 'TOPOGRAPHY // CLIMATE',
          mode: 'topography',
          desc: 'Tectonic rifts, atmospheric rivers, mountain basins, and how physical terrain silently dictates human history.'
        },
        {
          num: '02',
          name: 'Civilization & Infrastructure',
          coord: 'TRANSIT // LOGISTICS',
          mode: 'infrastructure',
          desc: 'Airports, power grids, subsea cables, and megacity transit systems — the monumental skeletons of modern life.'
        },
        {
          num: '03',
          name: 'Technology & Innovation',
          coord: 'COMPUTE // SYNTHESIS',
          mode: 'technology',
          desc: 'From semiconductor lithography to generative intelligence: examining tools that reorganize human capability.'
        },
        {
          num: '04',
          name: 'Economics & Incentives',
          coord: 'CAPITAL // FLOW',
          mode: 'economics',
          desc: 'Invisible markets, loyalty currencies, maritime trade bottlenecks, and the incentive loops steering institutions.'
        },
        {
          num: '05',
          name: 'Culture & Human Systems',
          coord: 'BEHAVIOR // DESIGN',
          mode: 'culture',
          desc: 'Urban rituals, architectural psychology, media ecosystems, and how collective meaning forms at scale.'
        },
        {
          num: '06',
          name: 'The Future',
          coord: 'HORIZON // 2050',
          mode: 'future',
          desc: 'Autonomous production, climate adaptation, orbital infrastructure, and the emergence of the solo creative studio.'
        }
      ],

      bookSpreads: [
        { title: 'Beyond the Prompt', subtitle: 'Chapter 01', left: 'One line of narration can call for field footage, a diagram or a reconstruction. Each picture does a different job.', right: 'Start by deciding what the shot needs to establish. Then choose the technique that gives the viewer the clearest evidence.' },
        { title: 'The Visual Recipe Library', subtitle: 'Chapter 09', left: 'A reusable recipe starts with a visual job, such as showing how two routes merge.', right: 'Specify the source inputs, the review frame and the pieces you need to hand off.' },
        { title: 'The Hybrid Production Pipeline', subtitle: 'Chapter 11', left: 'Carry one shot through the edit with the source files, timings and revision notes attached.', right: 'Keep the edit reversible so a research correction can reach the final cut without rebuilding the rest.' },
        { title: 'The Complete Production Case Study', subtitle: 'Chapter 17', left: 'The Airport You Don’t See follows an illustrative baggage route from check-in to departure.', right: 'A vector diagram makes the route legible. A rendered terminal gives it scale. The edit decides when each picture is useful.' }
      ],

      bookToc: [
        { num: '01–03', title: 'Understand', detail: 'Beyond the Prompt, The Director, Not the Operator, and Studio-Scale Capability.' },
        { num: '04–06', title: 'Equip', detail: 'Building Your Stack, The Creative Engine Atlas, and The Right Tool for the Right Visual.' },
        { num: '07–10', title: 'Direct', detail: 'Learning to See, Directing Intelligent Systems, The Visual Recipe Library, and Script-to-Visual Intelligence.' },
        { num: '11–13', title: 'Produce', detail: 'The Hybrid Production Pipeline, Parallel Production, and The Intelligent Edit.' },
        { num: '14–16', title: 'Optimize', detail: 'Intelligent Token Allocation, Render Once, Reuse Forever, and Quality Without Waste.' },
        { num: '17–19', title: 'Execute', detail: 'The Complete Production Case Study, Build Your First AI-Powered Production, and Your Evolving Production System.' }
      ],

      studioEcosystem: [
        {
          vol: 'VOL. 01',
          title: 'Beyond the Prompt',
          subtitle: 'Flagship Field Guide',
          status: 'FIRST-EDITION PREVIEW',
          flagship: true,
          bg: '#121212',
          fg: '#F3F0E9',
          accent: '#FF541F',
          pattern: 'grid'
        },
        {
          vol: 'VOL. 02',
          title: 'The Visual Systems Library',
          subtitle: 'Editorial Grids, LUTs & Type Specs',
          status: 'STUDIO CONCEPT',
          flagship: false,
          bg: '#EAE6DC',
          fg: '#101010',
          accent: '#FF541F',
          pattern: 'circles'
        },
        {
          vol: 'VOL. 03',
          title: "The AI Director's Toolkit",
          subtitle: 'Pre-Viz & Art Direction Workflows',
          status: 'STUDIO CONCEPT',
          flagship: false,
          bg: '#1C1D1F',
          fg: '#F3F0E9',
          accent: '#B9BDC2',
          pattern: 'lines'
        },
        {
          vol: 'VOL. 04',
          title: 'Documentary Story Architecture',
          subtitle: 'Narrative Engineering for Systems',
          status: 'STUDIO CONCEPT',
          flagship: false,
          bg: '#D9D5CA',
          fg: '#101010',
          accent: '#101010',
          pattern: 'bars'
        },
        {
          vol: 'VOL. 05',
          title: 'Cinematic Prompt Collections',
          subtitle: 'Lighting, Lens & Atmosphere Studies',
          status: 'STUDIO CONCEPT',
          flagship: false,
          bg: '#141414',
          fg: '#F3F0E9',
          accent: '#FF541F',
          pattern: 'cross'
        },
        {
          vol: 'VOL. 06',
          title: 'The Independent Production System',
          subtitle: 'Solo Studio Operations Manual',
          status: 'STUDIO CONCEPT',
          flagship: false,
          bg: '#E4E0D5',
          fg: '#101010',
          accent: '#FF541F',
          pattern: 'grid'
        },
        {
          vol: 'VOL. 07',
          title: 'Motion Design & Animation Recipes',
          subtitle: 'Fusion, SVG & Procedural Motion',
          status: 'STUDIO CONCEPT',
          flagship: false,
          bg: '#1A1A1A',
          fg: '#F3F0E9',
          accent: '#FF541F',
          pattern: 'circles'
        },
        {
          vol: 'VOL. 08',
          title: 'Creative Intelligence Playbooks',
          subtitle: 'Research & Code Orchestration',
          status: 'STUDIO CONCEPT',
          flagship: false,
          bg: '#F0ECE2',
          fg: '#101010',
          accent: '#101010',
          pattern: 'lines'
        }
      ],

      creativeStack: [
        {
          id: 'threejs',
          tool: 'Three.js',
          role: 'Geographic visualization & interactive 3D',
          hudLabel: 'THREE.JS // REAL-TIME WEBGL GLOBE',
          hudDesc: 'Interactive orbital Earth with highlighted Reality Check field coordinates and geodesic arcs. Drag to rotate.'
        },
        {
          id: 'unreal',
          tool: 'Unreal Engine',
          role: 'Cinematic environments & virtual production',
          hudLabel: 'UNREAL PIPELINE // PROCEDURAL CITYSCAPE',
          hudDesc: 'Real-time architectural massing and volumetric lighting study for urban infrastructure documentaries.'
        },
        {
          id: 'blender',
          tool: 'Blender',
          role: 'Procedural animation & 3D mechanical diagrams',
          hudLabel: 'BLENDER // EXPLODED OPTICAL ASSEMBLY',
          hudDesc: 'Exploded 3D mechanical diagram of an anamorphic cinema lens assembly. Toggle explode factor below.'
        },
        {
          id: 'fusion',
          tool: 'Fusion',
          role: 'Compositing, motion graphics & SVG parallax',
          hudLabel: 'FUSION // LAYERED VECTOR PARALLAX',
          hudDesc: 'Multi-plane topographic vector landscape with live cursor-driven depth parallax and compositing HUD.'
        },
        {
          id: 'generative',
          tool: 'Generative Imaging',
          role: 'Art direction & visual development',
          hudLabel: 'VISUAL DEV // LIGHTING & ATMOSPHERE MATRIX',
          hudDesc: 'Directed look-development study controlling focal atmosphere, color temperature, and tonal contrast.'
        },
        {
          id: 'orchestration',
          tool: 'AI Orchestration',
          role: 'Research, programming & production systems',
          hudLabel: 'ORCHESTRATION // LIVE PRODUCTION GRAPH',
          hudDesc: 'Automated creative pipeline connecting geospatial research, script architecture, 3D previz, and final delivery.'
        }
      ],

      articles: [
        {
          "title": "The Missing Dataset in the AI Age",
          "excerpt": "What gets lost when we leave our inner lives out of the record we hand to AI?",
          "url": "https://chasepremone.substack.com/p/the-missing-dataset-in-the-ai-age",
          "category": "Technology",
          "date": "Nov 27, 2025"
        },
        {
          "title": "The Human+ Threshold",
          "excerpt": "An opening note on why the publication exists and the questions it sets out to explore.",
          "url": "https://chasepremone.substack.com/p/the-human-threshold",
          "category": "Culture",
          "date": "Nov 16, 2025"
        },
        {
          "image": "geothermal-colors.webp",
          "title": "Why Yellowstone Looks Painted",
          "category": "Geography",
          "excerpt": "Follow the chemistry, temperature changes and microbial communities behind a hot spring’s bands of color.",
          "pitch": "Start above the spring, where the blue center gives way to bands of yellow and orange. Move to the runoff channels to see how that palette changes as water cools. The colors give us a way into a story about the conditions that make different kinds of life possible."
        },
        {
          "image": "silicon-cleanroom.webp",
          "title": "The Cleanest Room in the World",
          "category": "Technology",
          "excerpt": "One speck of dust offers a way into the precision behind a modern chip.",
          "pitch": "Start with a single particle on a wafer. Follow what happens when that particle gets in the way, then widen out to the air handling, clothing and machines that keep the process clean."
        },
        {
          "image": "skyscraper-wind.webp",
          "title": "How a Skyscraper Moves in the Wind",
          "category": "Infrastructure",
          "excerpt": "The details that keep a tall building comfortable on a windy day.",
          "pitch": "Begin at street level as a gust bends around the corner. Follow it up the tower, then look at how the building’s shape, structure and damping change the way it moves."
        },
        {
          "image": "pumped-hydro.webp",
          "title": "A Battery Made of Water",
          "category": "Infrastructure",
          "excerpt": "Follow electricity uphill through a pumped-storage power plant.",
          "pitch": "Start with two reservoirs at different elevations. On one trip water moves uphill. On the next it drives a turbine on the way back down. The story follows the equipment and the decisions that determine when the plant does each job."
        },
        {
          "image": "night-shift-city.webp",
          "title": "The City’s Night Shift",
          "category": "Infrastructure",
          "excerpt": "What maintenance crews can tell us about how a city works.",
          "pitch": "Follow an overnight shift and map the systems a street depends on before the first bus arrives. The story starts with a maintenance crew, then follows the work back into the drainage, transport or power network it keeps running."
        },
        {
          "image": "measuring-the-monsoon.webp",
          "title": "How Do You Measure a Monsoon?",
          "category": "Geography",
          "excerpt": "A field notebook about the instruments that turn changing weather into a record.",
          "pitch": "Begin with a rooftop rain gauge and compare what it records with what a radar sees. The story follows the choices researchers make about where to measure and how to interpret storms that can behave differently a few streets apart."
        }
      ]
    };
