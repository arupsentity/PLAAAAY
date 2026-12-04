/**
 * Curated Odd Word Out sets: three words share a clear category, one does not.
 * Each set was checked so the odd word is the only one outside the category and
 * there is no obvious alternative grouping that singles out a different word.
 */
export interface OddSet {
  category: string;
  members: [string, string, string];
  odd: string;
  /** Short note on what the odd word is, shown after answering. */
  note: string;
}

const RAW = `
Fruits|apple,pear,plum|carrot|a carrot is a vegetable
Planets|Mars,Venus,Saturn|Moon|the Moon is a natural satellite, not a planet
Birds|robin,sparrow,eagle|bat|a bat is a mammal
Mammals|mouse,horse,whale|salmon|a salmon is a fish
Shapes with straight sides|square,triangle,hexagon|circle|a circle has one curved edge
Even numbers|two,eight,twelve|nine|nine is odd
Prime numbers|three,seven,eleven|nine|nine is 3 × 3
Continents|Asia,Africa,Europe|Brazil|Brazil is a country
Oceans|Atlantic,Pacific,Indian|Sahara|the Sahara is a desert
Metals|iron,copper,silver|marble|marble is a stone
Insects|ant,beetle,wasp|spider|a spider has eight legs and is an arachnid
Vegetables|leek,carrot,cabbage|apple|an apple is a fruit
Racket sports|tennis,squash,badminton|golf|golf is played with clubs
Weather|rain,snow,hail|sand|sand is not weather
Organs of the body|heart,liver,lungs|elbow|an elbow is a joint
Units of length|inch,foot,mile|pound|a pound measures weight
Units of time|second,minute,hour|gram|a gram measures mass
Months|March,April,June|Monday|Monday is a day of the week
Days of the week|Monday,Friday,Sunday|August|August is a month
Reptiles|snake,lizard,crocodile|frog|a frog is an amphibian
Baby animals|kitten,puppy,lamb|goose|a goose is an adult bird (a baby is a gosling)
Gemstones|ruby,emerald,sapphire|granite|granite is a common rock
Rivers|Nile,Amazon,Thames|Everest|Everest is a mountain
Worn on the feet|boot,sandal,slipper|glove|a glove is worn on the hand
Kitchen utensils|whisk,ladle,spatula|hammer|a hammer is a tool
Tools|hammer,saw,drill|spoon|a spoon is cutlery
Furniture|sofa,chair,wardrobe|kettle|a kettle is an appliance
Liquids|water,milk,juice|salt|salt is a solid
Shades of red|scarlet,crimson,maroon|navy|navy is a shade of blue
Flowers|tulip,daisy,rose|oak|an oak is a tree
Trees|oak,birch,willow|tulip|a tulip is a flower
Words meaning happy|glad,cheerful,joyful|gloomy|gloomy means sad
Words meaning big|huge,giant,vast|tiny|tiny means very small
Ways of speaking|whisper,shout,mutter|sprint|to sprint is to run
Ways of moving quickly|sprint,dash,race|crawl|to crawl is to move slowly
Currencies|euro,dollar,yen|mile|a mile is a distance
Capital cities|Paris,Rome,Madrid|Spain|Spain is a country
Chess pieces|rook,knight,bishop|joker|a joker is a playing card
Dog breeds|poodle,beagle,terrier|Siamese|Siamese is a cat breed
Dairy foods|cheese,butter,cream|bread|bread is made from grain
Punctuation marks|comma,colon,hyphen|vowel|a vowel is a type of letter
Parts of a plant|root,stem,leaf|wing|a wing belongs to a bird or insect
Woodwind instruments|flute,clarinet,oboe|trumpet|a trumpet is a brass instrument
Card suits|hearts,clubs,spades|stars|stars are not a suit
Citrus fruits|lemon,lime,orange|banana|a banana is not a citrus fruit
3D shapes|cube,sphere,cone|square|a square is flat (2D)
Ways to cook|bake,boil,fry|sew|to sew is to stitch fabric
Ball games|football,rugby,cricket|chess|chess is a board game
Big cats|lion,tiger,leopard|wolf|a wolf is in the dog family
Farm animals|cow,sheep,pig|giraffe|a giraffe is a wild animal
Sea creatures|octopus,crab,jellyfish|camel|a camel lives on land
Musical instruments|violin,cello,harp|easel|an easel holds a painting
Words meaning fast|quick,rapid,swift|sluggish|sluggish means slow
Seasons|spring,summer,winter|morning|morning is a time of day
Body parts|knee,ankle,wrist|sleeve|a sleeve is part of clothing
Hot drinks|tea,coffee,cocoa|lemonade|lemonade is served cold
Things that give light|lamp,candle,torch|pillow|a pillow gives no light
Writing tools|pen,pencil,crayon|ruler|a ruler measures and draws lines but does not write
Grains|oats,wheat,rice|beef|beef is a meat
Countries in Europe|France,Italy,Poland|Japan|Japan is in Asia
`;

export const ODD_SETS: OddSet[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [category, members, odd, note] = line.trim().split('|');
    const m = members.split(',');
    return { category, members: [m[0], m[1], m[2]], odd, note };
  });
