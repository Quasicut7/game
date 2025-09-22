export interface WordCard {
  word: string;
  tabooWords: string[];
}

export const TABOO_WORDS: WordCard[] = [
  { word: "PIZZA", tabooWords: ["Italian", "Cheese", "Pepperoni", "Slice", "Dough"] },
  { word: "BASKETBALL", tabooWords: ["Sport", "Hoop", "Ball", "Court", "Game"] },
  { word: "COMPUTER", tabooWords: ["Technology", "Screen", "Keyboard", "Mouse", "Laptop"] },
  { word: "BIRTHDAY", tabooWords: ["Cake", "Party", "Candles", "Celebration", "Age"] },
  { word: "MOVIE", tabooWords: ["Film", "Cinema", "Actor", "Director", "Screen"] },
  { word: "GUITAR", tabooWords: ["Music", "Strings", "Play", "Sound", "Instrument"] },
  { word: "OCEAN", tabooWords: ["Water", "Sea", "Blue", "Waves", "Fish"] },
  { word: "COFFEE", tabooWords: ["Drink", "Hot", "Morning", "Caffeine", "Cup"] },
  { word: "AIRPLANE", tabooWords: ["Fly", "Wings", "Pilot", "Airport", "Sky"] },
  { word: "RESTAURANT", tabooWords: ["Food", "Menu", "Eat", "Kitchen", "Waiter"] },
  { word: "ELEPHANT", tabooWords: ["Animal", "Big", "Trunk", "Africa", "Gray"] },
  { word: "CHRISTMAS", tabooWords: ["Holiday", "Santa", "Tree", "Gifts", "December"] },
  { word: "HOSPITAL", tabooWords: ["Doctor", "Sick", "Medicine", "Nurse", "Patient"] },
  { word: "FOOTBALL", tabooWords: ["Sport", "Field", "Ball", "Team", "Goal"] },
  { word: "CHOCOLATE", tabooWords: ["Sweet", "Brown", "Candy", "Dessert", "Sugar"] },
  { word: "LIBRARY", tabooWords: ["Books", "Quiet", "Reading", "Study", "Shelves"] },
  { word: "WEDDING", tabooWords: ["Marriage", "Bride", "Groom", "Ceremony", "Ring"] },
  { word: "SMARTPHONE", tabooWords: ["Phone", "Mobile", "Apps", "Touch", "Call"] },
  { word: "GARDEN", tabooWords: ["Plants", "Flowers", "Green", "Grow", "Soil"] },
  { word: "SWIMMING", tabooWords: ["Water", "Pool", "Swim", "Wet", "Stroke"] },
  { word: "NEWSPAPER", tabooWords: ["News", "Read", "Paper", "Articles", "Daily"] },
  { word: "ELEVATOR", tabooWords: ["Up", "Down", "Floors", "Lift", "Building"] },
  { word: "DENTIST", tabooWords: ["Teeth", "Doctor", "Clean", "Drill", "Mouth"] },
  { word: "TELESCOPE", tabooWords: ["Stars", "Space", "Look", "Sky", "Far"] },
  { word: "VAMPIRE", tabooWords: ["Blood", "Bite", "Night", "Fangs", "Dracula"] },
  { word: "AMAZON", tabooWords: ["Shopping", "Online", "Delivery", "Jungle", "River"] },
  { word: "BATMAN", tabooWords: ["Hero", "Cape", "Gotham", "Dark", "Bruce"] },
  { word: "FACEBOOK", tabooWords: ["Social", "Media", "Friends", "Like", "Post"] },
  { word: "GOOGLE", tabooWords: ["Search", "Internet", "Engine", "Website", "Chrome"] },
  { word: "NETFLIX", tabooWords: ["Streaming", "Movies", "TV", "Watch", "Series"] },
  { word: "YOUTUBE", tabooWords: ["Videos", "Watch", "Channel", "Subscribe", "Google"] },
  { word: "INSTAGRAM", tabooWords: ["Photos", "Social", "Stories", "Filter", "Post"] },
  { word: "TIKTOK", tabooWords: ["Videos", "Dance", "Short", "App", "Viral"] },
  { word: "WHATSAPP", tabooWords: ["Message", "Chat", "Phone", "Text", "App"] },
  { word: "SNAPCHAT", tabooWords: ["Photos", "Disappear", "Filter", "Stories", "App"] },
  { word: "TWITTER", tabooWords: ["Tweet", "Social", "Follow", "Post", "Bird"] },
  { word: "SPOTIFY", tabooWords: ["Music", "Stream", "Songs", "Playlist", "Listen"] },
  { word: "UBER", tabooWords: ["Ride", "Car", "Driver", "App", "Transport"] },
  { word: "TESLA", tabooWords: ["Electric", "Car", "Musk", "Battery", "Auto"] },
  { word: "IPHONE", tabooWords: ["Apple", "Phone", "Mobile", "iOS", "Touch"] },
  { word: "ANDROID", tabooWords: ["Google", "Phone", "Mobile", "OS", "Robot"] },
  { word: "SAMSUNG", tabooWords: ["Phone", "Korean", "Galaxy", "Electronics", "Brand"] },
  { word: "MCDONALDS", tabooWords: ["Burger", "Fast", "Food", "Fries", "Golden"] },
  { word: "KFC", tabooWords: ["Chicken", "Fried", "Colonel", "Fast", "Food"] },
  { word: "STARBUCKS", tabooWords: ["Coffee", "Green", "Cafe", "Latte", "Chain"] },
  { word: "DOMINOS", tabooWords: ["Pizza", "Delivery", "Fast", "Food", "Chain"] },
  { word: "NIKE", tabooWords: ["Shoes", "Sports", "Brand", "Swoosh", "Just"] },
  { word: "ADIDAS", tabooWords: ["Shoes", "Sports", "Brand", "Stripes", "German"] },
  { word: "BMW", tabooWords: ["Car", "German", "Luxury", "Auto", "Brand"] },
  { word: "ROLEX", tabooWords: ["Watch", "Expensive", "Time", "Luxury", "Swiss"] },
  { word: "DISNEY", tabooWords: ["Movies", "Mickey", "Magic", "Castle", "Animation"] }
];

export const getRandomWord = (usedWords: string[] = []): WordCard => {
  const availableWords = TABOO_WORDS.filter(card => !usedWords.includes(card.word));
  
  if (availableWords.length === 0) {
    // Reset if all words have been used
    return TABOO_WORDS[Math.floor(Math.random() * TABOO_WORDS.length)];
  }
  
  return availableWords[Math.floor(Math.random() * availableWords.length)];
};