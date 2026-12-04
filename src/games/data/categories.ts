/**
 * Themed word groups used by Mystery Word, Word Search and Vowel Void.
 * Single words only, lower case, letters a–z, spelt the same in British and American English.
 */
export interface WordCategory {
  name: string;
  words: string[];
}

const c = (name: string, words: string): WordCategory => ({ name, words: words.split(/\s+/).filter(Boolean) });

export const CATEGORIES: WordCategory[] = [
  c('Animals', 'elephant giraffe tiger zebra monkey kangaroo penguin dolphin rabbit squirrel hedgehog leopard camel badger otter beaver walrus gorilla panther buffalo hamster donkey lizard turtle koala panda cheetah hippo llama'),
  c('Fruit', 'apple banana cherry grape lemon mango orange peach pear plum melon kiwi apricot coconut pineapple raspberry strawberry blueberry lime papaya nectarine fig guava'),
  c('Vegetables', 'carrot potato onion cabbage lettuce spinach broccoli cucumber pepper turnip parsnip radish celery garlic leek pea bean pumpkin cauliflower sprout'),
  c('Sports', 'tennis football cricket hockey rugby golf boxing cycling rowing swimming archery netball baseball judo karate skiing surfing sailing fencing badminton squash darts bowling'),
  c('Musical instruments', 'piano guitar violin drum flute trumpet cello harp banjo clarinet trombone saxophone ukulele tuba oboe organ cymbal bagpipes harmonica accordion xylophone viola'),
  c('Weather', 'rain snow cloud thunder lightning storm drizzle hail fog mist breeze wind frost sleet sunshine rainbow tornado hurricane blizzard gale drought'),
  c('In the kitchen', 'spoon fork knife kettle toaster oven fridge freezer ladle whisk grater sieve saucepan teapot plate bowl mug blender spatula colander'),
  c('Clothing', 'shirt jacket sweater scarf gloves socks boots hat skirt dress coat jeans shorts blouse tie belt apron hoodie cardigan sandals slippers'),
  c('The body', 'elbow knee ankle wrist shoulder finger thumb toe heel chin cheek forehead eyebrow nose ear neck spine stomach knuckle thigh shin lung heart liver kidney'),
  c('Jobs', 'doctor nurse teacher farmer pilot baker chef plumber dentist lawyer artist builder painter driver author singer actor judge waiter scientist engineer librarian mechanic electrician firefighter gardener cashier surgeon architect'),
  c('Space', 'planet comet star moon galaxy orbit rocket asteroid meteor nebula telescope astronaut satellite eclipse gravity universe crater cosmos'),
  c('Sea life', 'shark whale octopus squid crab lobster jellyfish starfish seahorse dolphin coral seaweed oyster mussel shrimp clam eel stingray turtle plankton'),
  c('Birds', 'robin eagle owl sparrow pigeon parrot penguin swan duck goose crow raven magpie falcon hawk heron flamingo ostrich peacock puffin woodpecker kingfisher wren gull pelican toucan swallow'),
  c('Transport', 'car bus train tram bicycle scooter taxi ferry yacht canoe helicopter plane rocket truck van motorbike submarine airship tractor coach glider kayak'),
  c('Colours', 'red blue green yellow purple orange pink brown black white violet indigo maroon scarlet crimson turquoise silver golden beige lilac magenta navy teal amber'),
  c('Countries', 'france spain italy germany japan china india brazil canada mexico egypt kenya peru chile norway sweden greece ireland poland portugal iceland nigeria ghana nepal cuba jamaica australia argentina'),
  c('Shapes', 'circle square triangle oval diamond star heart hexagon pentagon octagon cube sphere cone cylinder pyramid rectangle crescent prism'),
  c('Flowers', 'rose tulip daisy lily orchid poppy sunflower daffodil lavender iris violet bluebell pansy lilac jasmine dahlia marigold buttercup snowdrop crocus'),
  c('Around the home', 'sofa chair table bed desk wardrobe shelf cupboard lamp mirror curtain carpet cushion stool bench dresser bookcase armchair'),
  c('Baking', 'bread cake scone muffin biscuit pastry pie tart cookie flour sugar butter yeast dough icing cupcake croissant bagel pancake waffle'),
];
