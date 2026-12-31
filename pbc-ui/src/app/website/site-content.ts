/**
 * ALL public-website content lives here — edit this file to update the site.
 * Leave a contact field as '' to hide it. Add real photos to src/assets/images/gallery/
 * and list them in `gallery` (see the example) to replace the placeholder tiles.
 */
export const SITE = {
  name: 'Pollachi Basketball Club',
  short: 'PBC',
  tagline: 'Play · Unite · Rise',
  city: 'Pollachi, Tamil Nadu, India',
  url: 'https://pollachibbc.netlify.app',

  contact: {
    email: '',        // e.g. 'hello@yourclub.com'
    phones: [         // shown in Contact section, tap-to-call
      { label: 'Club Secretary — Dinesh Babu', number: '9677831080' },
      { label: 'Admin', number: '9566458256' },
      { label: 'Admin', number: '9789143008' },
      { label: 'Admin', number: '7010805358' },
      { label: 'Admin', number: '7502767747' }
    ],
    whatsapp: '919566458256', // floating chat button (digits, country code first)
    whatsappText: 'Hi Pollachi Basketball Club! I would like to know more about joining.',
    instagram: '',    // full URL
    facebook: '',     // full URL
    youtube: '',      // full URL
    address: 'Pollachi, Coimbatore District, Tamil Nadu',
    mapQuery: 'Pollachi, Tamil Nadu'
  },

  slides: [
    { eyebrow: 'Pollachi Basketball Club', title: 'PLAY. UNITE. RISE.', text: 'A home for every hooper in Pollachi — from first dribble to tournament night.',
      cta: { label: 'Join the Club', link: '/register' }, cta2: { label: 'Explore', link: '#about' }, art: 'logo', bg: '' },
    { eyebrow: 'Built in Pollachi', title: 'PLAYED WITH HEART.', text: 'Discipline on the court, brotherhood off it. This is where a city learns to love the game.',
      cta: { label: 'Our Programs', link: '#programs' }, cta2: { label: 'Meet the Team', link: '#team' }, art: 'ball', bg: 'assets/images/gallery/navy-team-hero.jpg' },
    { eyebrow: 'Train like a champion', title: 'EARN EVERY POINT.', text: 'Structured practice, real coaching and match-day experience that turns potential into performance.',
      cta: { label: 'See Training', link: '#programs' }, cta2: { label: 'Get in Touch', link: '#contact' }, art: 'court', bg: 'assets/images/gallery/polo-team-hero.jpg' },
    { eyebrow: 'Wear the colours', title: 'THE PBC JERSEY.', text: 'Crimson, orange and white — the colours of a club that plays together and rises together.',
      cta: { label: 'Join the Club', link: '/register' }, cta2: { label: 'Gallery', link: '#gallery' }, art: 'jersey', bg: '' },
    { eyebrow: "Ramsun's Trophy · November 2026", title: 'RUNNERS-UP. RISING.', text: 'A 2nd-prize finish at a state-level tournament — proof of what a Pollachi team can do when it plays as one.',
      cta: { label: 'Our Story', link: '#highlights' }, cta2: { label: 'Gallery', link: '#gallery' }, art: 'none', bg: 'assets/images/gallery/ramsun-stage-hero.jpg' }
  ],

  about: {
    heading: 'More than a club. A community.',
    paragraphs: [
      'Pollachi Basketball Club brings players, families and fans together around one simple idea — that the game makes us better people.',
      'We train regularly, compete in tournaments and open our doors to anyone with the hunger to learn. Whether you are lacing up for the first time or chasing a championship, there is a place for you in the PBC family.'
    ],
    points: ['Open to beginners and experienced players', 'Coach-led practice sessions', 'Tournament and friendly-match exposure', 'A strong culture of teamwork and respect']
  },

  facts: [
    { value: 5, suffix: '', label: 'Players on court' },
    { value: 4, suffix: '', label: 'Quarters to win' },
    { value: 24, suffix: 's', label: 'Shot clock' },
    { value: 100, suffix: '%', label: 'Heart, every game' }
  ],

  programs: [
    { icon: 'sports_basketball', title: 'Skill Development', text: 'Dribbling, shooting, passing and footwork drills that build a strong foundation.' },
    { icon: 'groups', title: 'Team Practice', text: 'Regular scrimmages and tactical sessions to sharpen game sense and chemistry.' },
    { icon: 'emoji_events', title: 'Tournaments', text: 'Represent PBC in local and regional competitions and learn what it takes to win.' },
    { icon: 'fitness_center', title: 'Fitness & Conditioning', text: 'Strength, speed and endurance training to keep every player game-ready.' },
    { icon: 'school', title: 'Coaching & Mentoring', text: 'Guidance on and off the court — technique, discipline and sportsmanship.' },
    { icon: 'volunteer_activism', title: 'Community Events', text: 'Fun games, meet-ups and outreach that grow basketball across Pollachi.' }
  ],

  values: [
    { word: 'PLAY', text: 'Love the game. Compete hard, enjoy every possession.' },
    { word: 'UNITE', text: 'One team, one family. We win and lose together.' },
    { word: 'RISE', text: 'Every session, a little better than yesterday.' }
  ],

  /** Team highlights — update names/roles to your real staff. */
  team: [
    { name: 'Head Coach', role: 'Coaching Staff', note: 'Leads training and game strategy.' },
    { name: 'Dinesh Babu', role: 'Club Secretary', note: 'Runs club operations, fixtures and member enquiries.' },
    { name: 'Team Captain', role: 'Players', note: 'Leads the squad on and off the court.' },
    { name: 'Volunteers', role: 'Community', note: 'The people who keep PBC moving.' }
  ],

  /** Add images like { src: 'assets/images/gallery/team1.jpg', alt: 'Team huddle' } */
  highlight: {
    kicker: 'Latest highlight',
    title: "Ramsun's Trophy — 2nd Prize",
    text: "In November 2026 the PBC squad travelled to the Ramsun's Trophy, a state-level basketball tournament held in memory of Rama Sadhasivam and Palaniyammal, and brought home the runners-up trophy.",
    badges: [{ icon: 'emoji_events', label: '2nd Prize' }, { icon: 'payments', label: '₹20,000 prize money' }, { icon: 'location_on', label: 'State-level tournament' }, { icon: 'event', label: '20–22 Nov 2026' }],
    photos: [
      { src: 'assets/images/gallery/ramsun-stage.jpg', alt: "PBC receiving the runners-up trophy at Ramsun's Trophy" },
      { src: 'assets/images/gallery/red-cheque.jpg', alt: 'PBC team with the 2nd prize cheque of ₹20,000' },
      { src: 'assets/images/gallery/red-trophy.jpg', alt: "PBC squad in crimson with the Ramsun's Trophy" }
    ]
  },

  /** fit: 'cover' crops to fill the tile, 'contain' shows the whole picture. thumb = small file for the grid; src opens in the viewer. */
  gallery: [
    { src: 'assets/images/gallery/ramsun-stage.jpg', thumb: 'assets/images/gallery/ramsun-stage-thumb.jpg', alt: "PBC receiving the runners-up trophy at Ramsun's Trophy", fit: 'cover' },
    { src: 'assets/images/gallery/red-trophy.jpg', thumb: 'assets/images/gallery/red-trophy-thumb.jpg', alt: "PBC squad in crimson with the Ramsun's Trophy", fit: 'cover' },
    { src: 'assets/images/gallery/night-lineup.jpg', thumb: 'assets/images/gallery/night-lineup-thumb.jpg', alt: 'PBC squad lined up under the lights', fit: 'cover' },
    { src: 'assets/images/gallery/red-cheque.jpg', thumb: 'assets/images/gallery/red-cheque-thumb.jpg', alt: 'PBC team with the 2nd prize cheque of ₹20,000', fit: 'cover' },
    { src: 'assets/images/gallery/polo-team.jpg', thumb: 'assets/images/gallery/polo-team-thumb.jpg', alt: 'PBC team in team polos with the trophy', fit: 'cover' },
    { src: 'assets/images/gallery/navy-team.jpg', thumb: 'assets/images/gallery/navy-team-thumb.jpg', alt: 'PBC team in navy and gold jerseys', fit: 'cover' },
    { src: 'assets/images/gallery/dharapuram-podium.jpg', thumb: 'assets/images/gallery/dharapuram-podium-thumb.jpg', alt: 'PBC receiving the 4th prize at the Dharapuram state-level tournament', fit: 'cover' },
    { src: 'assets/images/kit-navy.jpg', thumb: '', alt: 'PBC navy and gold jersey and shorts design', fit: 'contain' },
    { src: 'assets/images/kit-polo.jpg', thumb: '', alt: 'PBC team polo design', fit: 'contain' }
  ] as { src: string; thumb: string; alt: string; fit: string }[],

  /** Podium finishes shown under the highlight collage. */
  results: [
    { place: '4th', title: 'Dharapuram State-Level Tournament', sub: 'Dharapuram, Tamil Nadu · 23–27 Dec 2026', prize: '₹12,000 prize money', photo: 'assets/images/gallery/dharapuram-podium-thumb.jpg', full: 'assets/images/gallery/dharapuram-podium.jpg' },
    { place: '2nd', title: "Ramsun's Trophy", sub: 'State-level tournament · 20–22 Nov 2026', prize: '₹20,000 prize money', photo: 'assets/images/gallery/ramsun-stage-thumb.jpg', full: 'assets/images/gallery/ramsun-stage.jpg' }
  ],

  sponsors: [
    { name: 'Artistic Builders & Interiors', role: 'Kit Partner — Navy Jersey & Polo' },
    { name: 'Shri Gangai Traders', role: 'Kit Partner — Crimson Jersey' }
  ],

  /** Team kits. img: '' means use the built-in crimson jersey crop. */
  kits: [
    { name: 'Crimson Home Jersey', tag: 'Home', img: '', text: 'The signature PBC look — crimson with orange and white flame trims, and “Play · Unite · Rise” across the back.', sponsor: 'Shri Gangai Traders' },
    { name: 'Navy & Gold Jersey', tag: 'Away', img: 'assets/images/kit-navy.jpg', text: 'A bold navy and gold kit with sharp chevron panels, custom name and number, and the PBC badge over the heart.', sponsor: 'Artistic Builders & Interiors' },
    { name: 'Team Polo', tag: 'Off-court', img: 'assets/images/kit-polo.jpg', text: 'Grey, navy and orange polo for travel days, press events and everything off the court.', sponsor: 'Artistic Builders & Interiors' }
  ],

  faqs: [
    { q: 'How do I join Pollachi Basketball Club?', a: 'Tap “Join the Club”, create your account and the club will get in touch. You can also contact us using the details below.' },
    { q: 'Do I need prior experience?', a: 'No. We welcome beginners as well as experienced players, and train everyone at the right level.' },
    { q: 'What is the PBC Portal?', a: 'The portal is the members’ area where the club manages players, attendance, fees, tournaments and more. Members log in from the Portal button in the menu.' },
    { q: 'Can my business sponsor the club?', a: 'Yes — we love partnering with local businesses. Reach out through the contact section and we will share the options.' }
  ]
};
