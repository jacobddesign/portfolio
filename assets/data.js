/* ==========================================================
   PROJECT DATA — edit text here; both pages read from this.
   Gallery item sizes: full | half | third | quarter
   ========================================================== */
const IMG = "assets/img/";
const IG_PBC = { handle: "pbcofwilmington", verified: true, avatar: `${IMG}pbc/pbc-avatar.jpg` };   // PBC Design + Build's Instagram
const IG_FB = { handle: "appstate_fb", avatar: `${IMG}app-state/appstate-fb-avatar.jpg` };   // App State Football's Instagram
const VID = "assets/video/";
const g = (dir, files, size = "third") => files.map((f) => ({ src: `${IMG}${dir}/${f}.jpg`, size }));
// Nike Mind: one row of images all at the same height ([file, width / height])
const bRow = (list) => list.map(([f, ar]) => ({ src: `${IMG}boone-gardens/${f}.jpg`, size: "fit", flex: ar }));
const phRow = (dir, list) => list.map(([f, ar]) => ({ src: `${IMG}photography/${dir}/${f}.jpg`, size: "fit", flex: ar }));
const nikeRow = (list) => list.map(([f, ar]) => ({ src: `${IMG}nike-mind/${f}.jpg`, size: "fit", flex: ar }));
// Transparent PNG cards that scroll in a looping carousel
// height / width of each image, for the masonry layout
const withAr = (items, ratios) => items.map((it, i) => ({ ...it, ar: ratios[i] }));
const cards = (dir, files) => files.map((f) => ({ src: `${IMG}${dir}/${f}.png` }));
// Vector (SVG) images, e.g. logo panels built from the brand files
const svg = (dir, files, size = "third") => files.map((f) => ({ src: `${IMG}${dir}/${f}.svg`, size }));
// Theme-aware vectors: placed straight into the page so the site recolors them.
// kind: "type" = no background on either theme (colors set by CSS).
// bg: the artwork's original background ("dark" or "light"). It is dropped (outline only) on the matching site
// theme and kept on the other. panel: true = centre the artwork in a 3:2 panel (w = its width).
const vec = (dir, files, size, opts = {}) => files.map((f) => ({ vector: `${IMG}${dir}/${f}.svg`, size, ...opts }));
/* Each gallery group: { title, sub (grey 2nd line), desc, carousel?, items } */

window.PROJECTS = [
  {
    slug: "app-state-football",
    title: "App State Football",
    short: "App State Football",
    category: "Sports Graphics / Social",
    year: "2024 — 2026",
    role: "Graphic Designer",
    client: "Appalachian State Football",
    tools: "Photoshop, Illustrator, After Effects",
    cover: `${IMG}app-state/nsd25-cover.jpg`,   // the NSD 25 chenille patch on gold
    // the same cover, split into its four patches so the logo can slide in over the gold (bottom layer first)
    coverPieces: { label: "the NSD 25 chenille patches landing on gold", plate: `${IMG}app-state/nsd25-cover-plate.jpg`, pieces: [
      { src: `${IMG}app-state/nsd25-cover-25.png`, origin: "50% 64%" },
      { src: `${IMG}app-state/nsd25-cover-n.png`, origin: "31% 42%" },
      { src: `${IMG}app-state/nsd25-cover-s.png`, origin: "50% 38%" },
      { src: `${IMG}app-state/nsd25-cover-d.png`, origin: "67% 44%" },
    ] },
    thumb: `${IMG}app-state/social-media--gameday-liberty-2.jpg`,
    lead:
      "Two National Signing Days, a season of gameday content, and a recruiting toolkit built to make every Mountaineer commit feel like a headline.",
    challenge:
      "College football social moves fast. Graphics have to be ready the moment a recruit signs or a game kicks off. They also need to stand out in a crowded feed and stay unmistakably App State.",
    approach:
      "I built flexible templates for each campaign with gritty texture, bold black and gold, and type that scales from Instagram carousels to X posts. For the '26 class I explored stamp, spray paint, rock and silhouette directions before landing on a final system.",
    groups: [
      {
        title: "National Signing Day",
        sub: "2025",
        desc: "Every signee in the '25 class got a collectible, patch-covered player card in App State black and gold: chenille letters, plaid, stitching and a home-state badge. On signing day the cards were pieced together into one class quilt.",
        carousel: cards("app-state/nsd25-cards", ["juan-berchal", "armoni-weaver", "ja-torian-mack", "jaquari-lewis", "alex-sanchez", "charmarryus-bomar", "caleb-pitts", "dillon-galloway", "aiden-benton", "kaden-ellis", "max-guest", "noah-gillon", "keshawn-thomas", "lance-williams", "will-flowers", "ajswann", "barnes-jaden", "christian-conyer", "cohen-fuller", "davion-dozier", "garrison-butler", "jjkohl", "jake-mc-connachie", "john-lewis", "khalifa-keith", "rashod-dubinion", "shamarr-jackson"]),
        items: [
          // the signing-day post on the phone (caption, date and counts from the live post) and four player-card posts
          { size: "full", igwall: {
            phone: { ...IG_FB, ar: 1.3333, date: "December 4, 2024", stats: ["710", "16"],
              title: "We will welcome our newest Mountaineers to the #AppFamily today!", text: "#GoApp #NSD25 #RockBoyz25",
              insta: [`${IMG}app-state/signing-day-25--nsd25quilt.jpg`] },
            posts: ["calebpitts", "juanberchal", "armoniweaver", "maxguest"].map((k) => `${IMG}app-state/signing-day-25--${k}final.jpg`) } },
          // the same day on X: the signing-day post between two signee posts (text, date and counts from the live posts)
          { size: "full", name: "App State Football", handle: "@AppStateFB", avatar: IG_FB.avatar, tweets: [
            { img: `${IMG}app-state/signing-day-25--lewis-tweet.jpg`, ar: "4 / 5", date: "Dec 4, 2024", stats: ["5", "18", "151", "12K"],
              text: "Welcome to the #AppFamily, @TriggLewis4!\n\nRunning back from Fort Lauderdale, FL\n\n#GoApp #RockBoyz25" },
            { img: `${IMG}app-state/signing-day-25--nsd25-tweet.jpg`, ar: "1", date: "Dec 4, 2024", stats: ["1", "15", "73", "7.6K"],
              text: "We will welcome our newest Mountaineers to the #AppFamily today!\n\n#GoApp #NSD25 #RockBoyz25" },
            { img: `${IMG}app-state/signing-day-25--gillon-tweet.jpg`, ar: "4 / 5", date: "Dec 4, 2024", stats: ["7", "44", "291", "31K"],
              text: "Welcome to the #AppFamily, @gillon_noah!\n\nQuarterback from Tupelo, MS\n\n#GoApp #RockBoyz25" },
          ] },
        ],
      },
      {
        title: "Explored Patchwork",
        caption: true,   // a small caption under the row instead of a section heading
        desc: "Before the final cards, I worked the look out in fabric: blank patchwork panels in black, gold, grey and cream, an early layout of the cards pinned up mid-build, and chenille name lettering for each signee.",
        // one row, each image as tall as the others (flex = width / height)
        items: [["panels", 2.594], ["signign-day-idea", 1.6], ["names", 1]].map(([k, f]) => ({ ...g("app-state", [`signing-day-25--${k}`], "fit")[0], flex: f })),
      },
      {
        title: "National Signing Day",
        sub: "2026",
        desc: "For the '26 class I moved to a raw, stamped-and-sprayed look built around the highest-rated signing class in program and Sun Belt history. It ran as Instagram carousels, a teaser drop and individual graphics for every commit.",
        carousel: g("app-state", ["signing-day-26--kamauriaustin", "signing-day-26--bricewilliamson", "signing-day-26--syncereberry", "signing-day-26--cadenmuskus", "signing-day-26--scottlanddover", "signing-day-26--tylerhenderson", "signing-day-26--kamronburris", "signing-day-26--eisaevans", "signing-day-26--somadeaddy", "signing-day-26--sawyerarnold", "signing-day-26--jaydenthomas", "signing-day-26--gavinbarber", "signing-day-26--jamelhowse", "signing-day-26--natebranch"]),
        items: [
// the three posts as they ran on @appstate_fb (caption, date and counts from the live posts)
{ size: "full", ...IG_FB, date: "December 5, 2025", stats: ["1,898", "9", "27", "96"],
  title: "Meet Our Newest Mountaineers ✍️", bold: true, text: "Introducing our 29 early signees! For more info…",
  insta: ["01", "02", "03", "04"].map((k) => `${IMG}app-state/signing-day-26--signingclass-${k}.jpg`) },
{ size: "half", ...IG_FB, stats: ["1,826", "40", "23", "311"],
  title: "MAKING HISTORY", bold: true, text: "As we approach the end of the early signing period, our #NSD26 class already has the highest rankings in program history! #GoApp",
  insta: [`${IMG}app-state/signing-day-26--highestratedinappsthistory.jpg`] },
{ size: "half", ...IG_FB, date: "December 1, 2025", stats: ["569", "1", "6", "19"],
  title: "Almost time ⏳", text: "#GoApp #NSD26",
  insta: [`${IMG}app-state/signing-day-26--nsd26teaseroldtag.jpg`] },
        ],
      },
      {
        title: "Explored Styles",
        caption: true,   // a small caption under the row instead of a section heading
        desc: "Before locking the '26 look, I pushed six directions: rubber stamp, black stamp, spray paint, carved rock, silhouette and a full-class stamp sheet.",
        items: g("app-state", ["signing-day-26--stampdraft", "signing-day-26--blackstampdraft", "signing-day-26--spraypaintdraft", "signing-day-26--rockdraft1", "signing-day-26--silhouettedraft", "signing-day-26--signingclassstampdraft"], "sixth"),
      },
      {
        title: "Gameday/Social Graphics",
        desc: "Weekly matchup posters, rivalry and holiday posts, and moments like 9/11 and Labor Day. Each one is built fast to hit the feed before kickoff.",
        masonry: 3,   // three columns, each image dealt to the shortest
        // ordered so the three columns end nearly level
        items: withAr(g("app-state", ["social-media--gamedaymockup", "social-media--gameday-liberty-2", "social-media--noflyzone-2", "social-media--beattheheat-ragincajunsappposter", "social-media--boisestfinal", "social-media--homeandhome", "social-media--ecugameposter-2", "social-media--9-11football", "social-media--laborday2", "social-media--halloweenfinal2", "social-media--pumpkinappstate", "social-media--draftdayfinal", "social-media--christmascard3", "social-media--appnflplayers-3", "social-media--yosefontheshelf"], "third"), [1.2465, 1.2465, 1.25, 1.2465, 1.25, 0.8, 1.4008, 1.25, 1.25, 1.25, 1.25, 1.25, 1.3814, 1.25, 1.25]),
      },
      {
        title: "Recruiting",
        desc: "Graphics sent straight to prospects, from offers and visit-weekend welcomes to good-luck and holiday messages, all designed to make a recruit picture himself in black and gold.",
        masonry: 3,   // three columns, each image dealt to the shortest
        items: withAr(g("app-state", ["recruit-graphics--wewantyou", "recruit-graphics--paintyourfuture", "recruit-graphics--igniteyourpotential", "recruit-graphics--morethanfootball", "recruit-graphics--feartheneers2", "recruit-graphics--goodluckgraphic"], "third"), [1.3333, 1.4008, 1.2465, 1.4008, 1.25, 1.2465]),
      },
    ],
  },
  {
    slug: "nike-mind",
    title: "Nike Mind",
    short: "Nike Mind",
    category: "Packaging / Concept",
    year: "2026",
    role: "Packaging & Visual Identity",
    client: "Nike (Concept)",
    tools: "Illustrator, Photoshop, InDesign",
    cover: `${IMG}nike-mind/cover.jpg`,   // box-1775 cropped in to the three boxes (used where a photo is needed)
    // overview cover: the lid artwork on white, its rectangles sliding in from every side to make the design.
    // each slice is [left, top, width, height] in % of the artwork, then the side it comes from
    coverSlices: {
      src: `${IMG}nike-mind/panel-top.jpg`, ratio: 1800 / 1325, label: "the lid artwork assembling from its panels",
      slices: [[0, 0, 24, 100, "left"], [24, 0, 16, 100, "top"], [40, 0, 5.7, 100, "bottom"], [45.7, 0, 5.5, 100, "top"],
               [51.2, 0, 48.8, 57.2, "right"], [51.2, 57.2, 48.8, 42.8, "bottom"]],
    },
    thumb: `${IMG}nike-mind/box-1775.jpg`,
    lead:
      "A packaging system for the Nike Mind 001: three shoeboxes that turn what happens in an athlete's head into heat maps, sensory nodes and lab data.",
    challenge:
      "Nike Mind is about the athlete's head, not just their feet. The box needed to show an invisible state of mind and still read instantly as Nike.",
    approach:
      "I started from the shoe itself (its colors, the glowing nodes on the sole and the vertical swoosh) and from Japanese postmodern graphic design, which I studied in my graphic design history class. The nodes also echo shiatsu, the Japanese practice of pressing on points of the body. After sketching box and ad ideas and testing four poster directions, I built three boxes around heat-map gradients and a stark black-and-white type grid, then printed, cut and assembled them by hand, with a laser-cut size tag to match.",
    // rows of images at one height: [file, width / height]
    groups: [
      { title: "Research", sub: "Color, type & mood", small: true, desc: "Nike Mind's own cues set the direction: the shoe's sail, grey, crimson and black, the glowing orange nodes on its sole, a vertical swoosh and heat-map gradients. A mood board of neuroscience and sports imagery set the tone.",
        items: nikeRow([["moodboard", 1.769], ["color-study", 0.647], ["type-study", 0.647]]) },   // reference material, so one compact row
      { cont: true, items: [{ size: "full", swatches: [{ name: "Paper", hex: "#FAFAFA" }, { name: "Mint", hex: "#C4ECDB" }, { name: "Amber", hex: "#E5A350" }, { name: "Node Orange", hex: "#E76C30" }, { name: "Heat Coral", hex: "#DF4960" }, { name: "Plum", hex: "#803569" }, { name: "Ink", hex: "#141414" }] }] },   // sampled from the final box print files
      { title: "Sketches", desc: "Thumbnails for the box top and sides, and a page of ad concepts, drawn before anything went digital.",
        items: [{ src: `${IMG}nike-mind/sketches.jpg`, size: "full" }] },   // box and ad pages side by side as one sheet
      { title: "Ad Directions",
        caption: true,   // a small caption under the row, part of Sketches (as Explored Patchwork on App State)
        desc: "Four poster directions for the launch: blurred sensory nodes, a hollow swoosh, a thermal spectrum and a brain-scan gradient. Their heat-map color carried through to the boxes.",
        items: nikeRow([["ad-dot", 1.486], ["ad-hollow", 1.486], ["ad-thermal", 1.486], ["ad-gradient", 1.486]]) },
      { title: "Prototyping", sub: "Print, cut, fold", desc: "The dielines printed at a smaller scale, then cut, scored and folded into mini prototype boxes to test how the artwork wraps every edge.",
        items: nikeRow([["box-1773", 0.75], ["box-1774", 1.5]]) },
      { cont: true, items: nikeRow([["box-1778", 0.909], ["box-1777", 0.909]]) },
      { title: "Laser-Cut Size Label", desc: "A size tag in the style of a Nike box label (barcode, sizes and colorway) cut on a laser cutter to go with the boxes.",
        // the label artwork engraved into brushed silver by a scanning laser, as it was cut
        items: [{ laser: `${IMG}nike-mind/tag.jpg`, size: "fit", flex: 1.75, ar: 1050 / 600 }, ...nikeRow([["tag-1813", 0.75], ["tag-1814", 0.75], ["tag-1816", 0.75]])] },
      // the dieline, flat as printed, folds into the finished box as the page scrolls (3D, built from the face artwork in img/nike-mind/fold)
      { title: "The Final Design", desc: "Each face is its own composition (wordmark, NMSD monogram, size label, 001) so the box reads from any angle on a shelf. The printed dieline folds itself into the box; once it closes, drag to turn it all the way round.",
        items: [{ size: "full", fold: `${IMG}nike-mind/fold/` }] },
      { cont: true, items: [{ src: `${IMG}nike-mind/render.jpg`, size: "full" }] },
    ],
  },
  {
    slug: "boone-native-gardens",
    title: "Boone Native Gardens",
    short: "Boone Gardens",
    category: "Brand Applications / Wayfinding",
    year: "2026",
    role: "Brand Applications, Wayfinding, Packaging",
    client: "Boone Native Gardens",
    tools: "Illustrator, InDesign, Photoshop",
    // the seed packets lifted onto the brand's orange; the image sits whole on an orange field
    cover: `${IMG}boone-gardens/cover.jpg`, coverFill: "#d46142",
    // zoomed in on the packets, which drop onto the orange like the NSD patches do
    coverPieces: { label: "two Bee Balm seed packets dropping onto orange", bg: "#d46142", plate: `${IMG}boone-gardens/cover-plate.jpg`, pieces: [
      { src: `${IMG}boone-gardens/cover-packets.png`, origin: "50% 50%" },
    ] },

    thumb: `${IMG}boone-gardens/tile.jpg`,
    lead:
      "A rebrand pitch for a native-plant garden in Boone, NC. Nick Capelle designed the identity; I carried it into everything a visitor interacts with, from the roadside sign to the seed packet.",
    challenge:
      "The garden's old look didn't match its mission. The new identity had to work across wayfinding outdoors, retail, print and screens, and stay approachable for families.",
    approach:
      "I built the applications on Nick's modular color grid: each of the garden's areas takes a color from the palette, so signs, packets, print and the website all speak the same language.",
    groups: [
      { title: "The Brand", small: true,
        desc: "A bee-balm mark, two secondary flower shapes for the grid, RL Sace with Gyst for the wordmark, and a six-color palette. Identity by Nick Capelle; everything below is my work.",
        items: bRow([["brand-logo", 1.546], ["brand-secondary", 1.546], ["brand-type", 1.546], ["brand-palette", 1.546]]) },
      { title: "Wayfinding", sub: "& Signage", inline: true, desc: "The main gate sign, a color-keyed directory map, and parking, restroom and plant signs. Each garden area keeps its palette color from the map to the sign beside the bed.",
        items: bRow([["boonegardensmainsign", 1.333], ["boonenativegardensparking", 0.8], ["bathroom-gardens", 1.333]]) },
      { cont: true, items: bRow([["outdoor-banner-mockup-set-2", 1.5]]) },
      { cont: true, items: bRow([["boonegardensinformationalsign1", 0.8], ["smallsign", 0.667]]) },
      { title: "Seed Packets", desc: "A series of native-seed packets for the garden shop. The species name leads; the color band follows the flower, and the back carries care notes and a botanical illustration.",
        items: bRow([["seedpackets", 1.333], ["seedpackets2", 1.333]]) },
      { title: "Print", sub: "& Merch", inline: true, desc: "Business cards, a membership mailer built on the color grid, and the mark on shirts and hats for staff and the gift shop.",
        items: bRow([["business-cards", 1.41], ["mailer", 1.596]]) },
      { cont: true, items: bRow([["boonegardensshirtnew", 1], ["boonegardenshat", 1]]) },
      { title: "Digital", sub: "Applications", inline: true, desc: "A homepage that opens on the color grid, and social templates for plant sales and events.",
        items: bRow([["webmock", 1.5], ["socialmediamockup", 1.5]]) },
    ],
  },
  {
    slug: "pbc-design-build",
    title: "PBC Design + Build",
    short: "PBC",
    category: "Rebrand / Identity",
    year: "2026",
    role: "Logo Redesign, Brand System",
    client: "PBC Design + Build, with Maxwell Design Co.",
    tools: "Illustrator, Figma",
    cover: `${IMG}pbc/brand/logo-horizontal.svg`, coverBlock: "#FFFFFF", coverW: "64%", coverAnim: "build",   // vector logo; builds itself up
    thumb: `${IMG}pbc/cover.jpg`,
    lead:
      "A rebrand for a residential design-build firm. The new mark is built like their houses: solid, dimensional and precise.",
    challenge:
      "PBC had grown past its original wordmark. As the company took on larger projects, it needed a mark with the presence to match the quality of its craftsmanship and to stand out among local builders.",
    approach:
      "I started with sketches and three moodboard directions, refined toward a dimensional 'room' monogram paired with a confident grotesk, and built style tiles that carry the system across LinkedIn, real-estate marketing and print.",
    groups: [
      { title: "Process", sub: "Sketches", desc: "Rough logo sketches beside their digital redraws, read in pairs: P monograms, a 4-and-P ligature, stacked forms, and the dimensional 'room' box that became the mark.",
        items: [{ src: `${IMG}pbc/logo-sketchbook.jpg`, msrc: `${IMG}pbc/logo-sketchbook-m.jpg`, size: "full" }] },
      { title: "Typeface Tests", caption: true, desc: "Five type pairings set with the box mark, stacked and horizontal. Ticdar with Aeonik (outlined) became the final lockup.",
        items: [{ src: `${IMG}pbc/logo-type-tests.jpg`, size: "full" }] },
      { title: "Moodboards", caption: true, desc: "Three visual directions for where the brand could go.",
        items: g("pbc", ["moodboard-1", "moodboard-2", "moodboard-3"], "third") },
      { title: "Style Tiles", sub: "Proposed directions", desc: "The two style tiles PBC chose between, each setting color, type, imagery and a website direction for the new mark.",
        items: g("pbc", ["style-tile-2"], "full") },
      { cont: true, items: g("pbc", ["style-tile-1"], "full") },
      { title: "Social Applications", desc: "Instagram posts for @pbcofwilmington, where the box mark crops each photo, and four LinkedIn company-page banners shown on desktop, tablet and phone.",
        items: [
          { size: "half", ...IG_PBC, title: "Now on the market.", bold: true, text: "Custom design + build in Wilmington, NC. #PBCDesignBuild #WilmingtonNC",
            bg: "#f66c23", insta: [`${IMG}pbc/on-the-market-1.jpg`] },
          { size: "half", ...IG_PBC, title: "Details matter.", bold: true, text: "From the cabinetry to the faucet, every finish is chosen with purpose. #DetailsMatter",
            bg: "#54898e", insta: [`${IMG}pbc/details-matter-10.jpg`] },
          { size: "full", bg: "#7495b6", li: { layout: "duo", web: `${IMG}pbc/li-1.jpg`, app: `${IMG}pbc/li-2.jpg` } },
          { size: "half", bg: "#f66c23", li: { layout: "tablet", web: `${IMG}pbc/li-3.jpg` } },
          { size: "half", bg: "#b3cbcb", li: { layout: "phone", app: `${IMG}pbc/li-4.jpg` } },
        ] },
      { title: "Before / After", desc: "PBC's original wordmark next to the new dimensional monogram and grotesk lockup.",
        items: [{ src: `${IMG}pbc/logo-before.jpg`, size: "fit", flex: 1.6 }, { src: `${IMG}pbc/logo-after.jpg`, size: "fit", flex: 1.6 }] },
    ],
  },
  {
    slug: "living-ink",
    title: "Living Ink",
    short: "Living Ink",
    category: "Rebrand / Brand Identity",
    year: "2026",
    role: "Rebrand",
    client: "Living Ink (Concept)",
    tools: "Illustrator, Photoshop, Figma",
    cover: `${IMG}living-ink/mock-bucket-white.jpg`,
    // the tall ink bucket slides in across the table onto Toxic green (cutout with its own contact shadow)
    coverSlide: { label: "the white Living Ink bucket sliding across a neon green surface", bg: "#D3FD1F",
      src: `${IMG}living-ink/cover-bucket-v2.png`, cx: 60.4 },
    thumb: `${IMG}living-ink/tile-bucket.jpg`,
    lead:
      "A rebrand for Living Ink, a biotechnology company that turns algae waste into carbon-negative, biodegradable black pigments and printing inks, with an identity that feels scientific, industrial and forward-thinking.",
    challenge:
      "Living Ink's technology and industry partnerships put it at the forefront of sustainable material innovation, but its identity didn't show that level of impact. The old brand felt dated and lacked the polish to stand alongside the major companies it works with.",
    approach:
      "I simplified the name to Living Ink and moved away from the familiar visual language of sustainability brands toward a cutting-edge, synthetic, industrial direction: scientific textures, engineered materials, bold contrast and controlled forms that present the company as one shaping the future of materials and color.",
    groups: [
      { title: "Logo", sub: "Development", seamless: true, desc: "It started with pages of hand sketches exploring ink, growth and organic form. Five directions were then refined digitally before landing on the cell-like mark, built to stay consistent across every application.", items: [...g("living-ink", ["livinginksketches1", "livinginksketches2", "livinginksketches3"], "third"), ...g("living-ink", ["final5-1", "final5-2", "final5-3", "final5-4", "final5-5"], "fifth")] },
      { title: "Brand System", sub: "Logo, type, color & pattern", desc: "The icon is a petri dish seen from above: the ring is the dish and the shapes inside are colonies of algae, where Living Ink's pigment begins. The primary lockup stays consistent in Carbon or White, with an icon-only mark and a text-only wordmark for tighter spaces. Roobert Semibold leads headlines, Inter carries body copy, and JetBrains Mono adds a scientific texture. Carbon and White anchor the palette, with Toxic, Algae and Moss greens as accents, and thin strokes drawn from the icon add movement when photography doesn't fit.", items: [...vec("living-ink/brand", ["logo-primary"], "half", { bg: "light", panel: true, w: 62 }), ...vec("living-ink/brand", ["logo-knockout"], "half", { bg: "dark", panel: true, w: 62 }), ...vec("living-ink/brand", ["logo-icon"], "third", { bg: "light", panel: true, w: 38 }),
        // the why: drag between the algae specimen and the icon (both cropped to the dish, lined up exactly)
        { size: "third", compare: {
          a: `${IMG}living-ink/why/specimen-crop.jpg`, aLabel: "Specimen", aAlt: "Algae growing in a petri dish in the shape of the Living Ink icon",
          b: `${IMG}living-ink/why/mark-crop.svg`, bLabel: "Logo", bAlt: "The Living Ink icon",
          start: 50, bg: "#F7F7FF", ratio: "3 / 2",
        } },
        ...vec("living-ink/brand", ["logo-wordmark"], "third", { bg: "light", panel: true, w: 70 }), ...vec("living-ink/brand", ["typography"], "full", { kind: "type" }), { size: "full", swatches: [{ name: "Carbon", hex: "#231F20" }, { name: "Toxic", hex: "#D3FD1F" }, { name: "Algae", hex: "#C2F970" }, { name: "Moss", hex: "#B6EA67" }, { name: "Stone", hex: "#66717E" }, { name: "Dust", hex: "#D9D9D9" }, { name: "Powder", hex: "#F7F7FF" }, { name: "White", hex: "#FFFFFF" }] }, ...vec("living-ink/brand", ["pattern-1"], "third", { bg: "dark" }), ...vec("living-ink/brand", ["pattern-2"], "third", { bg: "light" }), ...svg("living-ink/brand", ["pattern-3"], "third")] },
      { title: "In Use", desc: "A promotional package and screen-printing ink buckets. Thin strokes drawn from the icon add texture and movement, while the Algae and Toxic greens are used sparingly as accents for energy and emphasis.", items: g("living-ink", ["mock-stationery", "mock-business-cards", "mock-bucket-white", "mock-bucket-black"], "half") },
      { title: "Digital Applications", desc: "Social posts and a light and dark website. Roobert Semibold headlines and Inter body copy keep the hierarchy clear, while JetBrains Mono gives technical details and captions a precise, scientific voice.", items: [...g("living-ink", ["mock-social-media"], "full"), ...g("living-ink", ["webmock1"], "full")] },
    ],
  },
  {
    slug: "the-collective-issue-x",
    title: "The Collective — Issue X",
    short: "The Collective",
    category: "Editorial / Print",
    year: "2024",
    role: "Layout & Editorial Design",
    client: "The Collective Magazine",
    tools: "InDesign, Photoshop",
    cover: `${IMG}collective/cover-cropped.jpg`, coverPos: "50% 0%",   // keep the masthead in view
    // the overview opens close up on the pages as they flip shut onto the front cover, then pulls back to the
    // magazine lying on red (the feature tile). box = where the magazine sits in that image (left, top, width, height)
    coverFlip: {
      label: "the magazine's pages flip shut onto the front cover, then the view pulls back to the magazine on red",
      still: `${IMG}framer/tile-collective.jpg`,
      box: ["31.125%", "13.59%", "37.75%", "72.91%"],
      base: `${IMG}collective/flip-thankyou-r.jpg`,
      // The book closes from the back page to the front cover. The spreads in print order (from the contents
      // page: Standing on My Shoulders p6, Wasted p10, Aero p14 … GTG2NYC p64), then reversed. Each leaf is one
      // sheet: it starts lying on the left showing that spread's left page, and lands on the right showing the
      // right page of the spread before it. The last sheet is the front cover, whose inside is the contents' left page.
      leaves: ["cover", "contents", "letter", "soms", "soms2", "wasted", "wasted2", "aero", "aero2", "punchdrunk", "wisp", "runaways",
        "eyesonme", "eyesonme2", "eyesonme3", "faceoff", "ephemeral", "puppy", "gtg2nyc", "gtg2nyc2", "headshot", "credits", "thankyou"]
        .reverse().flatMap((s, k, a) => k ? [{ front: `${IMG}collective/flip-${s}-r.jpg`, back: `${IMG}collective/flip-${a[k - 1]}-l.jpg` }] : []),
    },
    thumb: `${IMG}collective/coverscan.jpg`,
    lead:
      "Spreads for Issue X of The Collective, a student-run fashion magazine. Each story got its own typographic voice inside one printed book.",
    challenge:
      "A fashion editorial issue with a dozen shoots, each with its own mood, all needing to feel like chapters of the same magazine.",
    approach:
      "I paired a strict underlying grid with expressive, story-specific headline treatments, used generous negative space, and let full-bleed photography carry the pacing. The issue went to print, and these are scans of the finished book.",
    groups: [
      { title: "The Cover", desc: "The front and back covers of Issue X, the two pages that frame the whole book.", items: g("collective", ["coverpage", "backpage"], "half") },
      { title: "The Spreads", desc: "From the contents and editor's letter to the closing thank-yous, each fashion story gets its own headline treatment while sharing one underlying grid. These are scans of the printed book.", items: g("collective", ["contentsscan", "letterscan", "creditsscan", "headshotscan", "eyesonmescan", "eyesonmescan2", "eyesonmescan3", "wispscan", "aeroscan", "aeroscan2", "wastedscan", "wastedscan2", "somsscan", "somsscan2", "gtg2nycscan", "gtg2nycscan2", "punchdrunkscan", "faceoffscan", "runawaysscan", "ephemeralscan", "puppyscan", "thankyouscan"], "half") },
    ],
  },
];

/* ----------------------------------------------------------
   Home-page tiles (2-up grid, like the Framer site).
   Hero, logo and the first four tiles were saved from the
   Framer site into assets/img/framer/.
   ---------------------------------------------------------- */
const FR = `${IMG}framer/`;
window.HERO_IMG = `${FR}hero-portrait.jpg`;
window.LOGO_IMG = `${FR}logo.png`;

const TILES = {
  "the-collective-issue-x": { tag: "Editorial", img: `${FR}tile-collective.jpg`, bg: "#c8221f" },
  "app-state-football":     { tag: "Sports",    img: `${FR}tile-app-state.jpg`, bg: "#f2b632" },
  "living-ink":             { tag: "Branding",  img: `${IMG}living-ink/tile-bucket.jpg`, bg: "#D3FD1F" },
  "nike-mind":              { tag: "Packaging", img: `${FR}tile-nike-mind-v2.jpg`, bg: "#ffffff" },
  "pbc-design-build":       { tag: "Rebrand",   img: `${IMG}pbc/cover.jpg`, bg: "#ffffff" },
  "boone-native-gardens":   { tag: "Branding",  img: `${IMG}boone-gardens/tile.jpg`, bg: "#d46142" },
};
// Filter tags used on the Projects page
const TAGS = {
  "the-collective-issue-x": ["Editorial"],
  "app-state-football":     ["Sports"],
  "living-ink":             ["Branding"],
  "nike-mind":              ["Packaging"],
  "boone-native-gardens":   ["Branding", "Merch"],
  "pbc-design-build":       ["Branding"],
};
window.PROJECTS.forEach((p) => { p.tile = TILES[p.slug]; p.tags = TAGS[p.slug]; p.featured = true; });

/* ----------------------------------------------------------
   MORE WORK: not on the home page, listed on projects.html.
   PLACEHOLDERS: swap the text for real projects and add a
   cover + groups (same format as above) when you have images.
   ---------------------------------------------------------- */
window.PROJECTS.push(
  {
    slug: "photography", featured: false, order: 4, icon: "camera",
    title: "Photography", short: "Photography", category: "Sports / Portrait / Conceptual", year: "2024 — Now",
    role: "Photographer", client: "Personal & client work", tools: "Sony A7IV, Lightroom, Photoshop",
    tags: ["Photography"], tile: { tag: "Photography", bg: "#2b2b2b" },
    cover: `${IMG}photography/solitude/bus1.jpg`,
    lead: "Sports, portrait and conceptual series, each one shot as a set rather than a single frame.",
    challenge: "Each series has to hold together as a set, with one look carried from the first frame to the last.",
    approach: "I plan the series before shooting, then edit every frame to the same light, color and contrast.",
    // page head in the same format as Cover Art (title, write-up, details bar); one section per series
    head: { title: "Photography" },
    groups: [
      { title: "App State vs. JMU", desc: "Courtside coverage of App State basketball against JMU.", masonry: 3, joined: true,
        items: ["slide2", "slide3", "slide4", "slide5", "slide6", "slide7", "slide8", "slide9", "slide10"].map((f) => ({ src: `${IMG}photography/app-state-jmu/${f}.jpg`, size: "m", ar: 1.2571 })) },
      // rows of whole photos (width / height as flex), each row filling the width
      { title: "Running Out of Luck", framed: true, desc: "A runaway bride trying to get away from the typical American dream.",
        items: phRow("running-out-of-luck", [["jdd05259", 0.6667], ["jdd05301", 0.6667]]) },   // the two favourites, big
      { title: "Running Out of Luck", framed: true, cont: true, items: phRow("running-out-of-luck", [["jdd05081", 1.5], ["jdd05319", 1.5], ["testbillboard", 0.6667]]) },
      { title: "Solitude", framed: true, desc: "The peace of being with yourself.",
        items: phRow("solitude", [["bus1", 1.5], ["light", 0.6667], ["tree", 1.5]]) },
      { title: "Solitude", framed: true, cont: true, items: phRow("solitude", [["basketball1", 1.5], ["bridge", 1.5], ["lake", 1.5]]) },
      { title: "Solitude", framed: true, cont: true, items: phRow("solitude", [["hill", 1.5], ["spraypaint", 1.5]]) },
      // in story order: the empty room, the side portrait, shoes on, playing in front of the net, looking at the camera
      { title: "Untitled Series", framed: true, desc: "A black-and-white portrait study of myself.",
        items: phRow("untitled", [["absent", 1.5], ["artificial", 0.6667], ["window", 0.6667]]) },
      { title: "Untitled Series", framed: true, cont: true, items: phRow("untitled", [["environmental", 1.601], ["classic", 1.601]]) },
    ],
  },
  {
    // the logo archive: images to come (the "Logo Archive" folder is empty for now)
    slug: "logo-archive", featured: false, order: 3, icon: "pen",
    title: "Logo Archive", short: "Logo Archive", category: "Logos / Marks", year: "2020 — Now",
    role: "Logo Design", client: "Various", tools: "Illustrator",
    tags: ["Branding"], tile: { tag: "Logos", bg: "#e8e8e8" },
    lead: "A collection of logos and marks.", challenge: "", approach: "",
    head: { title: "Logo Archive", desc: "A collection of logos and marks for teams, events, brands and artists." },
    // squared, each mark scaled to about the same size on its own background; ordered so no two
    // tiles of the same color sit side by side or one above the other (5 across)
    groups: [
      { title: "Logos", noHead: true, items: [
        ["frank-ocean", "Frank Ocean Pyramids Icons · 2025"], ["apptv-10-years", "App TV 10 Years · 2024"], ["buenos-dias", "Buenos Días Boone, App TV · 2024"], ["kill-the-chosen", "Kill the Chosen · 2024"], ["fear-none", "Fear None · 2024"],
        ["agame", "A Game, App TV · 2024"], ["cheerwine", "Cheerwine Festival · 2023"], ["wasted", "Wasted · 2025"], ["live-at-rfg", "Live at RFG · 2024"], ["command", "Command · 2023"],
        ["fleet-feet-shoe", "Fleet Feet Shoe Sticker · 2024"], ["chapelboro", "Chapelboro · 2024"], ["mountaineer-next", "Mountaineer Next · 2025"], ["painted-paws", "Painted Paws · 2024"], ["wicked", "Wicked Record Label · 2022"],
        ["get-bakin", "Get Bakin', App TV · 2024"], ["apptv-10th", "App TV 10th Anniversary · 2024"], ["999", "999 Retro Logo · 2022"], ["rooted", "Rooted · 2023"], ["pro-skills-charlotte", "Pro Skills Basketball Charlotte · 2025"],
        ["higher-power", "Higher Power Farms · 2024"], ["pape-crew", "Pape Crew Associated · 2024"], ["rdg2", "Real Deal Geeker 2 · 2024"], ["born-to-run", "Born to Run, Fleet Feet Sticker · 2024"], ["hawks", "Holly Springs Hawks Baseball · 2023"],
        ["pro-skills-tag", "Pro Skills Basketball Tag · 2025"], ["cardinals-mark", "Cardinal's Mark · 2023"], ["el-diablo", "El Diablo · 2022"], ["shell-yeah", "Shell Yeah · 2022"], ["girls-growing-up", "Girls Growing Up · 2023"],
      ].map(([f, cap]) => ({ src: `${IMG}logo-archive/${f}${f === "wasted" || f === "pro-skills-charlotte" ? "-v2" : ""}.jpg`, size: "fifth", cap })) },
    ],
  },
  {
    slug: "cover-art", featured: false, order: 2, icon: "record",
    title: "Cover Art", short: "Cover Art", category: "Music / Visual Identity", year: "2023 — Now",
    role: "Designer", client: "Independent artists", tools: "Photoshop, Illustrator, After Effects",
    tags: ["Music"], tile: { tag: "Music", bg: "#4b2bd6" },
    cover: `${IMG}cover-art/cover-13.jpg`,
    lead: "Single, EP and album artwork, where the sound of a record sets the look before anything is designed.",
    challenge: "Every release has a few seconds in a scrolling feed to say what it sounds like, at the size of a thumbnail.",
    approach: "I start from the music: the mood, the artist and the title. Then I build one strong image around it, from photo collage and texture to type-led layouts, and test that it still reads small.",
    // page head in the same format as a single book (title, write-up, details bar); no overview block
    head: { title: "Cover Art", sub: "and posters", desc: "Single, EP and album artwork, where the sound of a record sets the look before anything is designed. Covers and posters, still and in motion." },
    groups: [
      { title: "Covers", sub: "and posters", noHead: true, masonry: true,
        // [cover number, height / width], in color order: white, red, orange, yellow, green, blue,
        // purple, black. Reorder here to rearrange the wall.
        // "m3" = motion cover 3 (assets/video/cover-art/motion-3.mp4), plays on its own.
        // A third value "pair" keeps that cover beside the one before it (cover, then its tracklist).
        // Stills 14, 24, 32 and 40 are left out: motion covers 6, 2, 5 and 3 are their animated versions.
        items: [
          /* white  */ ["m10",1.25],[1,1],[29,1],[4,1],[5,1],[6,1.25],
          /* red    */ [22,1],[7,1],[20,1],[21,1],[3,1,"pair"],[19,1.25],[17,1],[18,1],[16,1],[15,1.25],
          /* orange */ [13,1],[12,1],[10,1],[11,1],
          /* yellow */ [8,1],[9,1,"pair"],
          /* green  */ [35,1],[34,1],[33,1],
          /* blue   */ ["m5",1],[31,1],[30,1],["m1",1],[28,1],["m8",1],["m7",0.942],["m9",1],
          /* purple */ [26,1],[27,1],["m6",1],[23,1,"pair"],[2,1],[25,1],["m2",1.775],
          /* black  */ [36,1],[37,1],[38,1],[39,1.667],["m3",1],[41,1.294],["m4",1],[42,1.25],
        ].map(([n, ar, pair]) => ({
          ...(typeof n === "string"
            ? { video: `${VID}cover-art/motion-${n.slice(1)}.mp4` }
            : { src: `${IMG}cover-art/cover-${String(n).padStart(2, "0")}.jpg` }),
          size: "m", ar, pair: pair === "pair",
        })) },
    ],
  },
  {
    slug: "undergrad-work", featured: false, order: 1, icon: "book",
    title: "Books", short: "Books", category: "Book Design / Editorial", year: "2026 — Now",
    role: "Book Design", client: "Appalachian State University", tools: "InDesign, Photoshop, Illustrator",
    tags: ["Editorial"], tile: { tag: "Books", bg: "#1f5c8f" },
    cover: `${IMG}books/sources-may-vary/front.jpg`,
    /* books: each one opens like a small project (header, details, write-up) followed by a
       flip-through book. pages run front cover, inside pages in reading order (left, right,
       left, right…), back cover, so the count is always even. */
    books: [
      {
        slug: "sources-may-vary", title: "Sources May Vary", sub: "A design reader",
        meta: [["Genre", "Editorial reader"], ["Year", "2026"], ["Format", "112 pages, 8.5 × 10 in"], ["Printed by", "Mixam"]],
        desc: "A design reader made with my Static Design II class at Appalachian State. Each pair of students took an existing text about graphic design and annotated, illustrated and laid it out as a chapter. Sadie Rowell and I took on Michael Johnson's <em>Now Try Something Weirder</em> for our contribution, “Ideas, Ideas, and More Ideas.” I also designed the book's cover and its front and back matter.",
        // the whole book: cover, blank inside cover, pages 1–112, blank inside cover, back cover (null = blank page)
        pages: ["front", null, ...Array.from({ length: 112 }, (_, i) => i + 1), null, "back"]
          .map((n) => n === null ? null : `${IMG}books/sources-may-vary/${typeof n === "number" ? `p${String(n).padStart(3, "0")}` : n}.jpg`),
        ratio: "4 / 5",
        blank: "#FFD800",   // inside covers: the same yellow as the contents pages
        // the pages I designed, shown as printed objects under the flip book
        // kinds: closed (front/back view of the bound book), spread (open book, two pages), sheet (single loose page)
        mockTitle: "Front & back matter",
        mockDesc: "The front and back covers and the title spread I designed for this edition.",
        spine: { color: "#FFD800", text: "sources may vary: a design reader" },
        mockups: [
          { kind: "closed", side: "front", size: "half" },
          { kind: "spread", pages: [2, 3], size: "full" },
          { kind: "closed", side: "back", size: "half" },
        ],
        // my chapter: the drawings and lettering pulled off the pages as black ink.
        chapter: {
          title: "Ideas, Ideas,", sub: "and More Ideas",
          desc: "Alongside Sadie Rowell, I designed this chapter around Michael Johnson's <em>Now Try Something Weirder</em>, contributing all of the illustrations and the hand-drawn lettering for the title and pull quotes. The drawings turn the essay into a sketchbook brainstorm of ideas: a designer's little book of tips and tricks within the larger reader.",
          dir: `${IMG}books/sources-may-vary/ideas/`,
          // each doodle file shown whole, every drawing at the same height, in rows: [file, width, height]
          illustrations: [
            [["doodle-2", 1178, 1800], ["doodle-6", 1524, 1397], ["doodle-7", 608, 1732], ["doodle-3", 1530, 1680]],
            [["doodle-4", 1168, 1739], ["doodle-1", 1216, 1800], ["doodle-8", 1156, 1722], ["doodle-5", 1149, 1723]],
          ],
          // phone order, two per row
          mobile: ["doodle-2", "doodle-3", "doodle-6", "doodle-7", "doodle-4", "doodle-1", "doodle-8", "doodle-5"],
          // spreads from the chapter, shown as open books: title, two with the most drawings, last
          spreads: [[24, 25], [28, 29], [36, 37], [38, 39]],
          lettering: [
            { file: "title.png", alt: "Ideas, Ideas and More Ideas, hand-lettered chapter title", wide: true },
            { file: "quote-wrong.png", alt: "Pull quote: Wrong can sometimes absolutely be right" },
            { file: "quote-typeface.svg", alt: "Pull quote: The typeface you want doesn't exist… create it" },
          ],
        },
      },
      {
        // an accordion book: no pages to turn, so each side is shown as one long panorama
        slug: "homestead", title: "Homestead",
        meta: [["Genre", "Artist book"], ["Format", "Accordion, 4 × 5 in, 65 in extended"], ["Printing", "Risograph & cyanotype"], ["Made with", "Sean D'Ambra & David Morvil"]],
        desc: "A handmade accordion artist book about factory farming and the cost of convenience, developed with Sean D'Ambra and David Morvil. It's printed in risograph, with a duotone cyanotype in blue and yellow, on French Paper Speckletone. Folded, it closes to 4 × 5 inches; opened out, it stretches about 65 inches. The cover layers banana tissue (kozo and banana fiber from Thailand, bleached and dyed with madder root), brown Amate bark paper handmade in Mexico by Otomi artisans, and Speckletone.",
        ratio: "5 / 4",
        paper: "#E8DCD2",   // French Paper Speckletone, Natural (sampled from the photos, lifted to daylight)
        front: `${IMG}books/homestead/front.jpg`,
        back: `${IMG}books/homestead/back.jpg`,
        panoramas: [
          { title: "Side One", sub: "The farm", desc: "A black-and-white panorama of barns, fences, cattle and hills that runs the full length of the book.", src: `${IMG}books/homestead/side-one.jpg` },
          { title: "Side Two", sub: "The cost of convenience", desc: "Turn the book over and the same farm's animals and barns return, with red, blue and yellow accents and bold text.", src: `${IMG}books/homestead/side-two.jpg` },
        ],
        photosTitle: "The Book", photosSub: "Printed & bound",
        photos: [
          ...g("books/homestead", ["photo-6019"], "full"),
          ...g("books/homestead", ["photo-6010", "photo-6011", "photo-6012"], "third"),
          ...g("books/homestead", ["photo-6018"], "full"),
          ...g("books/homestead", ["photo-6014", "photo-6015", "photo-6016"], "third"),
          ...g("books/homestead", ["covers"], "full"),   // front and back covers, combined into one photo
        ],
      },
      {
        slug: "open-this-wall", title: "Open This Wall", sub: "A risograph zine",
        meta: [["Genre", "Zine"], ["Format", "Saddle stitch, 4.25 × 5.5 in"], ["Printing", "Risograph"], ["Pages", "20"]],
        desc: "I based the zine on <em>open this wall</em> by Berlioz, pulling repeated phrases from his music that resonated with me and pairing them with emotionally charged colors taken from his album art. From there, I developed thumbnails and thought out how I would incorporate my own photography to capture personal, introspective moments that reflect these emotions and experiences.",
        // cut from flat scans of the printed zine: front, inside cover and intro, one spread per ink color in the
        // story order of the thumbnails (and the all-pages photo), back
        pages: ["front", "info-l", "info-r",
          ...["red", "blue", "yellow", "green", "pink", "orange", "lightblue", "purple"].flatMap((c) => [`${c}-l`, `${c}-r`]),
          "back"].map((n) => `${IMG}books/open-this-wall/${n}.jpg`),
        allPages: `${IMG}books/open-this-wall/all-pages.jpg`,   // every spread laid out together, shown under the flip book
        ratio: "758 / 1000",   // the page images (all cut to this exact shape, so a turning page matches the still one)
        binding: "saddle",   // shelf mockup: thin stapled fold instead of a flat spine
        spine: { color: "#e6e6e8", text: "open this wall" },
        photosTitle: "Process", photosSub: "Sketches & printing",
        photos: [
          ...g("books/open-this-wall", ["photo-1569", "photo-1570"], "half"),
          ...g("books/open-this-wall", ["photo-1583", "photo-1585", "photo-1591"], "third"),
        ],
      },
    ],
    groups: [],
  },
);

// Home grid shows featured projects in TILES order; extras follow.
const ORDER = Object.keys(TILES);
const rank = (p) => (p.featured ? ORDER.indexOf(p.slug) : 100);
window.PROJECTS.sort((a, b) => rank(a) - rank(b));

/* ----------------------------------------------------------
   CONTACT FORM
   endpoint: paste a form-service URL to receive messages
   directly (e.g. Formspree: "https://formspree.io/f/abcdwxyz").
   Left empty, the form opens the visitor's email app instead.
   ---------------------------------------------------------- */
window.CONTACT = {
  endpoint: "",
  email: "dieblerj@gmail.com",
};

/* ----------------------------------------------------------
   AWARDS (About page): from the "Awarded Work" folder.
   img:     shown beside the cursor on hover and in the pop-up.
   video:   optional local .mp4; plays in the pop-up instead of the image.
   youtube: optional YouTube video ID (the part after watch?v=); embeds a player.
            Leave it out and the row still works (text-only pop-up).
   project: optional slug; adds a "View project" link in the pop-up.
   ---------------------------------------------------------- */
window.AWARDS = [
  {
    year: "2026", title: "Student Winner", org: "GDUSA Design Awards",
    work: "Wasted", project: "the-collective-issue-x",
    img: `${IMG}awards/gdusa-wasted.jpg`,                // collage laid out like the award announcement: logo, title spread, double-exposure spread
    desc: "<em>Wasted</em>, the fashion story on overconsumption that Natalie Gardner and I made for The Collective Issue X, was named a Student Winner in Graphic Design USA's American Design Awards.",
  },
  {
    year: "2026", title: "Honorable Mention", org: "UCDA Design Awards",
    work: "Boone Native Gardens", project: "boone-native-gardens",
    img: `${IMG}awards/ucda-boone-native-gardens.jpg`,
    desc: "The full Boone Native Gardens identity (logo, wayfinding, signage, merch, seed packets and website), designed with Nick Capelle, was recognized at the University & College Designers Association Design Awards.",
  },
  {
    year: "2026", title: "3rd Place", org: "Prelude DMV",
    work: "Mozaic, Hip Hop Set",
    img: `${IMG}awards/prelude-dmv-mozaic.jpg`,          // hover image + video poster
    youtube: "lB6M15B8FGo",                               // youtube.com/watch?v=lB6M15B8FGo, plays when the pop-up opens
    desc: "I produced the hip hop set for Mozaic's competition routine, which took 3rd place in the competing team division at the Prelude DMV Dance Competition.",
  },
  {
    year: "2025", title: "People's Choice", org: "Art + Design Expo",
    work: "Bluetooth",
    img: `${IMG}awards/expo-bluetooth.jpg`,
    desc: "A hand-illustrated, retro-style advertisement for Bluetooth, chosen by visitors as the People's Choice at the Art + Design Expo.",
  },
  {
    year: "2023", title: "1st Place", org: "Gifts of Gold",
    work: "Lil Uzi Vert",
    img: `${IMG}awards/gifts-of-gold-lil-uzi-vert.jpg`,
    desc: "A torn-paper collage portrait of Lil Uzi Vert, built up from layered scraps of color and texture against a bright yellow ground.",
  },
  {
    year: "2023", title: "Judges' Choice", org: "FALC Awards",
    work: "As I Walk Thru the Path",
    img: `${IMG}awards/falc-as-i-walk-thru-the-path.jpg`,
    desc: "A painting of a figure walking a marsh creek under a deep blue sky.",
  },
];
