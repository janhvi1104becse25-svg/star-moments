// Category configuration: each category has a distinct celestial tint,
// glow color, and badge styling so stars look varied and meaningful in the sky.
export const CATEGORIES = [
  {
    name: 'Happiness',
    color: '#ffd166',
    glow: 'rgba(255, 209, 102, 0.75)',
    emoji: '☀️',
  },
  {
    name: 'Achievement',
    color: '#7bf1a8',
    glow: 'rgba(123, 241, 168, 0.75)',
    emoji: '🏆',
  },
  {
    name: 'Friendship',
    color: '#72efdd',
    glow: 'rgba(114, 239, 221, 0.75)',
    emoji: '🤝',
  },
  {
    name: 'Family',
    color: '#ff9ebb',
    glow: 'rgba(255, 158, 187, 0.75)',
    emoji: '🏡',
  },
  {
    name: 'Gratitude',
    color: '#c77dff',
    glow: 'rgba(199, 125, 255, 0.75)',
    emoji: '🙏',
  },
  {
    name: 'Random Joy',
    color: '#90e0ef',
    glow: 'rgba(144, 224, 239, 0.75)',
    emoji: '🌈',
  },
];

// Supported emoji reactions displayed in the Star popup and Moment cards.
export const REACTIONS = [
  { key: 'heart', emoji: '❤️', label: 'Love' },
  { key: 'sparkle', emoji: '✨', label: 'Sparkle' },
  { key: 'smile', emoji: '😊', label: 'Smile' },
  { key: 'star', emoji: '🌟', label: 'Shine' },
];

export function getCategoryMeta(categoryName) {
  return (
    CATEGORIES.find((cat) => cat.name === categoryName) || {
      name: 'Happiness',
      color: '#ffd166',
      glow: 'rgba(255, 209, 102, 0.75)',
      emoji: '✨',
    }
  );
}

// Helper to build ISO timestamps relative to the current date so Today and
// Previous Days in "Daily Sky Replay" always look lively right out of the box.
function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function daysAgoAt(daysAgo, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

// Realistic sample happy moments for initial demo population.
export function createSampleMoments() {
  return [
    {
      id: 'sample-1',
      authorName: 'Aarav Mehta',
      isAnonymous: false,
      text: 'Finally solved a tough React bug I had been stuck on for two days, and my team cheered when the build went green!',
      category: 'Achievement',
      reactions: { heart: 14, sparkle: 9, smile: 7, star: 11 },
      starX: 18,
      starY: 28,
      starSize: 1.25,
      createdAt: hoursAgo(1.2),
    },
    {
      id: 'sample-2',
      authorName: 'Anonymous Stargazer',
      isAnonymous: true,
      text: 'A stranger paid for my morning coffee because I left my wallet at home. Restored my faith in kindness today.',
      category: 'Random Joy',
      reactions: { heart: 24, sparkle: 15, smile: 12, star: 18 },
      starX: 44,
      starY: 22,
      starSize: 1.35,
      createdAt: hoursAgo(2.5),
    },
    {
      id: 'sample-3',
      authorName: 'Maya Lin',
      isAnonymous: false,
      text: 'Video called my grandparents after three weeks and heard my grandpa laugh until he cried at my cooking story.',
      category: 'Family',
      reactions: { heart: 19, sparkle: 8, smile: 16, star: 9 },
      starX: 73,
      starY: 31,
      starSize: 1.2,
      createdAt: hoursAgo(3.8),
    },
    {
      id: 'sample-4',
      authorName: 'Rohan Kulkarni',
      isAnonymous: false,
      text: 'Watched the golden sunset from the college rooftop with my best friends while sharing hot samosas after exams.',
      category: 'Friendship',
      reactions: { heart: 16, sparkle: 11, smile: 14, star: 12 },
      starX: 61,
      starY: 56,
      starSize: 1.3,
      createdAt: hoursAgo(5.1),
    },
    {
      id: 'sample-5',
      authorName: 'Sofia Patel',
      isAnonymous: false,
      text: 'Grateful for quiet rainy evenings, warm tea, and a playlist that makes everything feel peaceful.',
      category: 'Gratitude',
      reactions: { heart: 11, sparkle: 13, smile: 8, star: 10 },
      starX: 29,
      starY: 64,
      starSize: 1.05,
      createdAt: hoursAgo(0.4),
    },
    {
      id: 'sample-6',
      authorName: 'Noah Brooks',
      isAnonymous: false,
      text: 'My little sister learned to ride her bicycle without training wheels today and yelled "I am flying!"',
      category: 'Happiness',
      reactions: { heart: 22, sparkle: 14, smile: 20, star: 17 },
      starX: 84,
      starY: 46,
      starSize: 1.3,
      createdAt: daysAgoAt(1, 18, 25),
    },
    {
      id: 'sample-7',
      authorName: 'Ananya Sharma',
      isAnonymous: false,
      text: 'Received a handwritten thank-you note from a junior I mentored during our hackathon prep.',
      category: 'Gratitude',
      reactions: { heart: 15, sparkle: 12, smile: 10, star: 14 },
      starX: 37,
      starY: 42,
      starSize: 1.15,
      createdAt: daysAgoAt(1, 14, 10),
    },
    {
      id: 'sample-8',
      authorName: 'Anonymous Stargazer',
      isAnonymous: true,
      text: 'Found an old Polaroid inside a library book with a tiny sticky note that said "Hope you have a bright week!"',
      category: 'Random Joy',
      reactions: { heart: 18, sparkle: 19, smile: 13, star: 15 },
      starX: 52,
      starY: 74,
      starSize: 1.1,
      createdAt: daysAgoAt(1, 10, 45),
    },
    {
      id: 'sample-9',
      authorName: 'Liam Chen',
      isAnonymous: false,
      text: 'Ran 5 kilometers without stopping for the first time ever! Small progress still counts as magic.',
      category: 'Achievement',
      reactions: { heart: 12, sparkle: 9, smile: 11, star: 16 },
      starX: 13,
      starY: 54,
      starSize: 1.15,
      createdAt: daysAgoAt(2, 19, 15),
    },
    {
      id: 'sample-10',
      authorName: 'Priya Nair',
      isAnonymous: false,
      text: 'My roommates surprised me with a midnight birthday cupcake and fairy lights when I came back from late lab work.',
      category: 'Friendship',
      reactions: { heart: 27, sparkle: 18, smile: 21, star: 20 },
      starX: 77,
      starY: 72,
      starSize: 1.35,
      createdAt: daysAgoAt(2, 23, 5),
    },
    {
      id: 'sample-11',
      authorName: 'Elena Gomez',
      isAnonymous: false,
      text: 'Baked chocolate chip cookies from scratch and didn’t burn a single batch!',
      category: 'Happiness',
      reactions: { heart: 9, sparkle: 7, smile: 15, star: 8 },
      starX: 65,
      starY: 20,
      starSize: 1.0,
      createdAt: daysAgoAt(3, 16, 40),
    },
  ];
}
