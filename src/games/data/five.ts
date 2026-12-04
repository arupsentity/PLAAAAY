/**
 * Five-letter words. ANSWERS are common base words (used as hidden words);
 * EXTRA are further valid guesses (plurals, verb forms, less common words).
 * Words spelt differently in British and American English are left out.
 */
const ANSWERS_RAW = `
about above abuse actor acute adapt admit adopt adore adult after again agent agony agree ahead alarm album alert alias alibi
alien alike alive allow alloy alone along aloud alpha altar alter amaze amber amend among ample anger angel angle angry ankle
anvil apart apple apply apron arena argue arise aroma array arrow aside aspen asset atlas attic audio audit avoid awake award
aware awful bacon badge badly bagel baker banjo barge baron basic basil basin basis batch baton beach beard beast begin being
belly below bench berry bingo birch birth bison black blade blame bland blank blast blaze bleak bleed blend bless blind blink
bliss block bloom blown bluff blunt blush board boast bonus boost booth bound boxer brace braid brain brake brand brass brave
bread break breed brick bride brief brine bring brink brisk broad broke brook broom broth brown brush buddy budge bugle build
built bulge bully bunch bunny burst cabin cable camel canal candy canoe cargo carry carve catch cause cease chain chair chalk
chant chaos charm chart chase cheap cheat check cheek cheer chess chest chick chief child chill chime chirp choir chord chose
chunk cider civic civil claim clamp clash clasp class clean clear clerk click cliff climb cling cloak clock close cloth cloud
clown coach coast cobra cocoa comet comic comma coral couch cough could count court cover crack craft cramp crane crash crate
crawl crazy cream creek creep crept crest crisp croak cross crowd crown crude cruel crumb crush crust cubic curry curve cycle
daily dairy daisy dance dealt death debit debut decay decor decoy delay delta denim dense depot depth derby diary digit diner
dirty disco ditch diver dizzy dodge doing donor doubt dough dozen drain drama drank drape drawn dread dream dress dried drift
drill drink drive drone drove drown dusty duvet dwarf dwell eager eagle early earth easel eaten eerie eight elbow elder elect
elite embed ember empty enemy enjoy enter entry equal equip erase error erupt essay event every exact exile exist extra fable
faint fairy faith false fancy fatal fault feast fence ferry fetch fever fewer field fiery fifth fifty fight final finch first
fizzy flair flake flame flash flask fleet flesh flick fling flint float flock flood floor flora flour fluid flush flute focus
foggy force forge forth forty forum found frail frame frank fraud fresh fried frill frisk front frost froze fruit fully fungi
funny furry fussy fuzzy gecko genie genre ghost giant given gland glare glass glaze gleam glide glint globe gloom glory gloss
glove gnome going goose gorge grace grade grain grand grant grape graph grasp grass grate grave gravy great greed green greet
grief grill grind groan groom gross group grove growl grown gruff grunt guard guess guest guide guilt habit hairy handy happy
hardy harsh hasty hatch haunt haven heard heart heavy hedge hefty hello heron hinge hippo hitch hobby hoist holly honey horse
hotel hound house hover human humid hunch hurry husky hutch hyena icing ideal idiom igloo image imply index inlet inner input
irony issue itchy ivory jeans jelly jetty jewel joint joker jolly joust judge juice juicy jumbo jumpy kayak kebab kiosk kitty
knack knead kneel knelt knife knock known koala label ladle lance large laser lasso latch later laugh layer leafy learn lease
leash least leave ledge legal lemon level lever light lilac limit linen liner liver llama lobby local lodge lofty logic loose
lotus lover lower loyal lucky lunar lunch lying lyric magic major maker mamba mango manor maple march marsh match mayor meant
medal media melon mercy merit merry messy metal midst might milky mimic mince minor minus misty mixed mixer model moist money
month moody moose moral motor motto mount mouse mouth movie muddy munch mural music naive nasty naval nerve never newly niece
night ninja ninth noble noise north notch novel nudge nurse nylon oasis occur ocean offer often olive onion opera orbit order
organ other otter ought ounce outer owner oxide ozone paint panda panel panic paper party pasta paste patch pause peace peach
pearl pedal penny perch peril pesky petal petty phase phone photo piano piece pilot pinch pitch pivot pixel pizza place plaid
plain plane plank plant plate plaza plead pluck plumb plume plump plush poker point polar poppy porch pouch pound power prank
prawn press price pride prime print prior prism prize probe prone proof prose proud prove prowl prune pulse punch pupil puppy
purse quack quail quake queen query quest queue quick quiet quilt quite quota quote radar radio rainy raise rally ranch range
rapid ratio raven razor reach react ready realm rebel refer reign relax relay reply rhyme rider ridge rifle right rigid rinse
ripen risen risky rival river roast robin robot rocky rodeo rogue roomy roost rotor rough round route rowdy royal rugby ruler
rural rusty sadly saint salad salon salsa salty sandy sauce sauna savvy scale scalp scaly scare scarf scary scene scent scold
scone scoop scope score scout scrap screw scrub sedan seize sense serum serve seven shack shade shady shaft shake shaky shall
shame shape share shark sharp shave shawl sheep sheer sheet shelf shell shift shine shiny shirt shock shone shook shoot shore
short shout shove shown shred shrub shrug siege sieve sight silky silly since siren sixth sixty skate skier skill skirt skull
slack slang slant slate sleek sleep sleet slept slice slick slide slime slimy sling slope sloth slump slurp slush smack small
smart smash smear smell smile smirk smock smoke snack snail snake snare sneak sneer sniff snoop snore snort snout snowy soapy
sober solar solid solve sonar sonic sorry sound south space spade spare spark spawn speak spear speed spell spend spent spice
spicy spike spill spine spite spoil spoke spook spool spoon sport spout spray spurt squad squat squid stack staff stage stain
stair stake stale stalk stall stamp stand stare stark start stash state steak steal steam steed steel steep steer stick stiff
still stilt sting stink stock stomp stone stood stool stoop store stork storm story stove strap straw stray strip strut stuck
study stuff stump stung stunt style sugar suite sulky sunny super surge swamp swarm swear sweat sweep sweet swell swept swift
swing swirl swish swoop sword swore sworn syrup table tacky taken tally tango taste tasty taunt teach tease teddy teeth tempo
tempt tense tenth thank theft their theme there these thick thief thigh thing think third thorn those three threw throw thumb
thyme tiara tidal tiger tight timer timid tired title toast today token tongs tooth topaz topic torch total touch tough towel
tower toxic toxin trace track trade trail train trait tramp trash tread treat trend trial tribe trick tried troop trout truce
truck truly trunk trust truth tulip tummy tuner tutor tweak tweet twice twine twirl twist udder ultra uncle under unfit union
unite unity until unzip upper upset urban usage usher usual utter vague valid value valve vault venue verge verse video vinyl
viola viper virus visit vista vital vivid vocal voice voter vowel wacky wafer wagon waist waive waltz waste watch water weary
weave wedge weigh weird whale wharf wheat wheel where which while whine whirl whisk white whole whose widen widow width wield
winch windy witch witty woken woman world worry worse worst worth would wound woven wrath wreck wrist write wrong wrote yacht
yearn yeast yield young youth yummy zebra zesty
`;

const EXTRA_RAW = `
acres acted adder added aided aimed aired aisle align alley aloft amuse ashen ashes atoms aunts awoke baked bakes balls bands
banks barks barns based bases baths beads beams beans bears beats beech beefy beige bells belts bendy bikes bills birds bites
blare blimp bloat blood blues blurb blurt boats bogus bolts bones books boots bored bossy botch bowls brawl brawn bream broil
brood brunt buggy bulbs bulky bumpy burly burnt bushy cacti cadet camps cards cared cares carts cases cater cells chaps chewy
chimp chips chomp chops cinch cited clans claws cleat clips clubs clued clues clump clung coals coats coins comes cones cooks
corny costs crank craze crepe cried cries crook crops cubes cuffs curls curly dared dares darts dates dawns deals decks deeds
dents desks deter diced dimly dingy dives docks dolls domes doors drags draws drier dries drips drops drums ducks duels duets
dunes dwelt dying earns eased eases edged edges edits eject elves enact ensue epoch evade evict evoke expel faced faces facts
fades fails falls fangs farms fears feeds feels feral files filed fills films finds fines fired fires firms fishy fists fixed
fixes flags flaps flare flats flaws fleas flies flips flirt floss flown flung foals foamy folds folks fonts foods fools forks
forms forts fouls foxes freak freed frees fries frogs fumes funds fuses gains gales games gangs gases gates gauge gauze gears
geese gifts gills girls gives glued glues gnats goals goats gourd gowns grabs grins grips gripe grubs gruel gulls gusts
gusty hairs halls halts hands hangs hares harps hated hates hauls hawks heads heals heaps hears heats heels heirs helix helps
herbs herds hikes hills hilly hints hired hives holds holes homes hoods hooks hoops hoped hopes horns hosts hours howls hulls
hunts hurts icons idols irons items jails joins jokes jumps karma keeps kicks kinds kings kites knees knits knobs knots knows
laced lacks lakes lambs lamps lands lanes lapse lasts lawns leads leaks leans leaps leapt leeks lends liked likes limbs limes
lined lines links lions lists lived lives loads loans locks lofts logos loops lords loved loves lumps lumpy lungs lurch lures
madly maids mails makes males malls manes mania marks masks mates mazes meals means meats meaty medic meets melts menus miles
mills minds mined miner mines mints mitts mixes moans moats modem moles monks moods moons moors mossy moths moved moves mower
mules mushy musty myths nails named names nanny necks needs needy nests nicer nifty nodes noses notes nouns nutty oaths oddly
opens optic orcas ovals ovens owing owned packs pages pails pains pairs palms pants parks parts pasty paved peaks pears pecks
peels peers perks pests picks piers piled piles pills pines pints pipes plans plays plots plugs plums poles polls ponds pools
ports posed poses posts pours prays props puffs puffy pulls pumps purge rafts rails rains raked rakes ramps ranks rates reads
rears reeds reefs reels rents rests rides rings rinks riots rises roads roams roars robes rocks rolls roofs rooms roots ropes
roses rouge ruins rules sacks sails sales sands saved saves scans scars seals seams seats seeds seeks seems sells sends sheen
shins ships shoes shops shots shows showy shuts sided sides sighs signs sills sinks sites sized sizes skids skies skims skins
skips slabs slams slaps slash sleds slips slits slots slows slugs smelt snags snaps snows soaks soaps soars socks sofas soils
songs soups spans spied spies spins spits spots stabs stags stars stays stems steps stews stirs stops stubs studs suits swans
swaps sways swims tails takes tales talks tamed tanks tapes tasks taxed taxes taxis teams tears teens tells tends tents terms
tests texts thaws tides tiers tiles tilts times tints toads tones tools tours towns trams traps trays trees treks tries trims
trips trots tubas tubes tucks tufts tunes turns tusks twigs twins typed types urged urges using vases veils veins vents verbs
vests vines visas voted votes wages waits wakes walks walls wands wants wards warns warts wasps waved waves waxed weeds weedy
weeks weeps wells wider winds wines wings winks wiped wiper wipes wired wires wiser wives women woods woody words wordy works
worms wraps years yells yolks zones
`;

const split = (s: string): string[] => s.split(/\s+/).filter(Boolean);

export const FIVE_ANSWERS: string[] = split(ANSWERS_RAW);
export const FIVE_EXTRA: string[] = split(EXTRA_RAW);
export const FIVE_ALL: string[] = Array.from(new Set([...FIVE_ANSWERS, ...FIVE_EXTRA]));
