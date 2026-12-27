/**
 * Shared Girl & Boy Thamboolam gift definitions with traditional Tamil names,
 * short labels ("what it is"), concise auspicious takeaways (shown on every grid card),
 * and full culturally authentic significance explanations (shown inside each opened modal).
 */

export const BANGLE_COLORS = [
  {
    id: 'emerald',
    name: 'Emerald Green',
    short: 'Emerald',
    tamil: 'பச்சை',
    meaning: 'Prosperity, renewal & quiet growth',
    blessing: 'May your days flourish like fresh green paddy fields after the first rain.',
    fill: '#0E7A56',
    highlight: '#5FE0AE',
    rim: '#074B34',
    dot: '#F4D473',
  },
  {
    id: 'kumkum',
    name: 'Kumkum Red',
    short: 'Kumkum',
    tamil: 'குங்குமம்',
    meaning: 'Joy, warmth & heartfelt love',
    blessing: 'May every doorway you enter welcome you with affection and festive joy.',
    fill: '#A81734',
    highlight: '#FF7D96',
    rim: '#640B1D',
    dot: '#F8DC8A',
  },
  {
    id: 'gold',
    name: 'Temple Gold',
    short: 'Gold',
    tamil: 'தங்கம்',
    meaning: 'Radiance, grace & abundance',
    blessing: 'May light, laughter, and golden blessings linger brightly in your home.',
    fill: '#C7921C',
    highlight: '#FFE68C',
    rim: '#7D5808',
    dot: '#FFF6D8',
  },
  {
    id: 'peacock',
    name: 'Peacock Teal',
    short: 'Peacock',
    tamil: 'மயில்நீலம்',
    meaning: 'Peace, balance & serene courage',
    blessing: 'May calm skies and steadfast peace walk beside you through every season.',
    fill: '#136B78',
    highlight: '#6CE0EC',
    rim: '#093D45',
    dot: '#F5DA82',
  },
  {
    id: 'saffron',
    name: 'Marigold Saffron',
    short: 'Saffron',
    tamil: 'மஞ்சள்',
    meaning: 'Optimism, energy & new beginnings',
    blessing: 'May every morning bring fresh hope, good health, and smiling moments.',
    fill: '#D97B18',
    highlight: '#FFC86A',
    rim: '#8A4905',
    dot: '#FFF3C4',
  },
];

export const VELLI_MOTTOES = [
  {
    id: 'prosperity',
    title: 'Prosperity',
    tamil: 'வளம்',
    line: 'May steady abundance, generous hands, and grateful hearts fill your home.',
  },
  {
    id: 'strength',
    title: 'Strength',
    tamil: 'உறுதி',
    line: 'May you stand calm, resilient, and true like silver through every season.',
  },
  {
    id: 'peace',
    title: 'Peace',
    tamil: 'அமைதி',
    line: 'May clarity of mind and quiet harmony guide every step ahead.',
  },
  {
    id: 'wisdom',
    title: 'Wisdom',
    tamil: 'அறிவு',
    line: 'May curiosity, kindness, and thoughtful discernment illuminate your path.',
  },
];

const SHARED_COCONUT = {
  id: 'coconut',
  title: 'Coconut',
  tamilLabel: 'தேங்காய்',
  sub: 'Blessing card inside',
  meaning: 'Purity, humility & sweet abundance',
  significance:
    'In Tamil tradition, the whole coconut mirrors a noble life: a humble outer husk cradling cool, pure water and wholesome nourishment inside. Offering it wishes you inner strength, sincerity, and unbroken sweetness of heart.',
  icon: '🥥',
};

const SHARED_BETEL = {
  id: 'betel',
  title: 'Betel Leaves & Nuts',
  tamilLabel: 'வெற்றிலை பாக்கு',
  sub: 'A warm wish inside',
  meaning: 'Harmony, respect & lasting bonds',
  significance:
    'Paired betel leaves and areca nut are the timeless heart of Thamboolam. Given always as a pair, they celebrate togetherness, warm hospitality, and goodwill — reminding us that every joyful milestone is richer when shared.',
  icon: '🍃',
};

const SHARED_LETTER = {
  id: 'letter',
  title: 'Sealed Letter',
  tamilLabel: 'அன்பு மடல்',
  sub: 'From Padmini & Venkat',
  meaning: 'Gratitude & cherished friendship',
  significance:
    'A personal note sealed with love. Long after the flowers fade and music settles, a heartfelt word carries the warmth of everyone who gathered to bless a new beginning.',
  icon: '✉️',
};

export const GIRL_GIFTS = [
  SHARED_COCONUT,
  SHARED_BETEL,
  {
    id: 'kumkum',
    title: 'Manjal & Kumkum',
    tamilLabel: 'மஞ்சள் குங்குமம்',
    sub: 'Auspicious tilak blessing',
    meaning: 'Health, radiance & auspicious grace',
    significance:
      'Turmeric (Manjal) has been cherished for centuries as a symbol of healing, vitality, and pure beginnings, while vermilion (Kumkum) honors joyful energy, courage, and warmth. Together they bless every home with wellness and light.',
    icon: '🪔',
  },
  {
    id: 'jasmine',
    title: 'Mallipoo Jasmine',
    tamilLabel: 'மல்லிகைப்பூ',
    sub: 'Jasmine garland photo frame',
    meaning: 'Purity, serenity & sweet fragrance',
    significance:
      'Fresh white Madurai mallipoo woven into fragrant garlands embodies gentleness, peace, and graceful beauty. Placing it in a Thamboolam wishes that your days stay fragrant with calm joy and fond memories.',
    icon: '🌼',
  },
  {
    id: 'bangles',
    title: 'Glass Bangles',
    tamilLabel: 'கண்ணாடி வளையல்',
    sub: 'Interactive chime thamboolam',
    meaning: 'Joy, music & protective fortune',
    significance:
      'With every chime of your bangles, may happiness find its way to you. Traditionally offered in auspicious emerald, kumkum red, and gold, glass bangles celebrate feminine radiance, cheerful rhythm, prosperity, and loving protection.',
    icon: '✨',
  },
  SHARED_LETTER,
];

export const BOY_GIFTS = [
  SHARED_COCONUT,
  SHARED_BETEL,
  {
    id: 'kumkum',
    title: 'Chandanam & Kumkum',
    tamilLabel: 'சந்தனம் குங்குமம்',
    sub: 'Cool sandalwood & tilak',
    meaning: 'Calm mind, clarity & inner strength',
    significance:
      'Fragrant sandalwood paste (Chandanam) is traditionally offered to bring coolness, poise, and clear focus, paired with a gentle touch of Kumkum for auspicious energy and steady confidence.',
    icon: '🪔',
  },
  {
    id: 'angavastram',
    title: 'Angavastram Silk Frame',
    tamilLabel: 'அங்கவஸ்திரம்',
    sub: 'Gold zari portrait frame',
    meaning: 'Honor, dignity & warm respect',
    significance:
      'In South Indian weddings, presenting a gold-bordered silk angavastram honors guests with heartfelt dignity and esteem. This royal zari frame celebrates your cherished place in our celebration.',
    icon: '🧣',
  },
  {
    id: 'vellikaasu',
    title: 'Velli Kasu',
    tamilLabel: 'வெள்ளி காசு',
    sub: 'Auspicious silver coin thamboolam',
    meaning: 'Steady prosperity & good fortune',
    significance:
      'An auspicious silver coin (Velli Kasu) is a timeless Tamil blessing symbolizing honest abundance, calm resilience, and enduring goodwill — wishing that fortune flows steadily through your life and generosity returns manifold.',
    icon: '🪙',
  },
  SHARED_LETTER,
];

export function getThamboolamGifts(gender = 'girl') {
  return gender === 'boy' ? BOY_GIFTS : GIRL_GIFTS;
}
