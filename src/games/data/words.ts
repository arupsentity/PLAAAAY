/**
 * A compact dictionary of common English words (3–7 letters) for the word games.
 * Words that are spelt differently in British and American English are left out,
 * so every word here is spelt the same on both sides of the Atlantic.
 * Imported only by word-game modules, so it is code-split from the site shell.
 */
import { FIVE_ALL } from './five';

const W3 = `
ace act add ado age ago aid aim air ale all and ant any ape apt arc are ark arm art ash ask ate awe bad bag ban bar bat bay
bed bee beg bet bib bid big bin bit boa bob bog boo bow box boy bud bug bun bus but buy bye cab can cap car cat cod cog con
cot cow coy cry cub cue cup cut dab dad dam day den dew did die dig dim din dip doe dog don dot dry due dug duo dye ear eat
ebb egg ego elf elk elm end era eve ewe eye fad fan far fat fax fed fee few fig fin fir fit fix flu fly foe fog for fox fry
fun fur gab gag gap gas gel gem get gig gin gnu got gum gun gut guy gym had ham has hat hay hem hen her hid him hip his hit
hob hog hop hot how hub hue hug hum hut ice icy ill imp ink inn ion its ivy jab jam jar jaw jay jet jig job jog jot joy jug
jut keg key kid kin kit lab lad lag lap law lay led leg let lid lie lip lit log lot low lug mad man map mat may men met mid
mix mob mop mow mud mug nab nag nap net new nib nil nip nod nor not now nun nut oak oar oat odd ode off oil old one opt orb
ore our out owe owl own pad pal pan par pat paw pay pea peg pen pep per pet pew pie pig pin pit ply pod pop pot pro pry pub
pug pun pup put rag ram ran rap rat raw ray red rib rid rig rim rip rob rod roe rot row rub rug rum run rut rye sad sag sap
sat saw say sea see set sew shy sin sip sir sit six ski sky sly sob son sow soy spa spy sty sub sum sun tab tag tan tap tar
tax tea tee ten the tie tin tip toe ton too top tot tow toy try tub tug two urn use van vat vet vex via vie vow wag war was
wax way web wed wet who why wig win wit woe wok won woo wow yak yam yap yes yet yew you zap zip zoo
`;

const W4 = `
able ache acid acne acre acts aged ages aids aims airs airy ajar akin ally also alto amid ants apes arch area aria arms army
arts asks atom aunt auto avid away awed axes axis axle baby back bade bags bait bake bald bale ball balm band bang bank bans
bare bark barn bars base bash bask bath bats bead beak beam bean bear beat beds beef been beep bees beet begs bell belt bend
bent best bets bias bike bill bind bins bird bite bits blew blob blot blow blue blur boar boat body boil bold bolt bond bone
book boom boot bore born boss both bout bowl bows boys brag bran brew brim buds bugs bulb bulk bull bump bunk buns burn bury
bush busy buys buzz cabs cafe cage cake calf call calm came camp cane cans cape caps card care carp cars cart case cash cask
cast cats cave cell chat chef chew chin chip chop cite city clad clam clan clap claw clay clip clog clot club clue coal coat
code coil coin cola cold colt comb come cone cook cool cope copy cord core cork corn cost cots cove cows crab crew crib crop
crow cube cubs cues cuff cull cups curl cute cuts dabs dads daft damp dams dare dark darn dart dash data date dawn days daze
dead deaf deal dear debt deck deed deep deer dent deny desk dial dice died dies diet digs dime dine dips dirt dish dive dock
does dogs doll dome done doom door dose dots dove down doze drab drag draw drew drip drop drum dual duck duel dues duet dull
duly dumb dump dune dusk dust duty dyed each earl earn ears ease east easy eats echo edge edit eels eggs else emit ends envy
epic even ever evil exam exit eyed eyes face fact fade fail fair fake fall fame fang fans fare farm fast fate fawn fear feat
feed feel fees feet fell felt fend fern feud figs file fill film find fine fins fire firm fish fist fits five flag flap flat
flaw flea fled flew flip flit flop flow foal foam foes fogs foil fold folk fond font food fool foot ford fore fork form fort
foul four fowl foxy free frog from fuel full fume fund fuse fuss gain gait gala gale game gang gape gaps garb gash gasp gate
gave gaze gear gems gene gift gild gill girl gist give glad glee glen glow glue glum gnat goad goal goat goes gold golf gone
gong good gown grab gram grew grid grim grin grip grit grow grub gulf gull gulp gums gush gust guts hail hair half hall halo
halt hams hand hang hard hare harm harp hash hate haul have hawk haze hazy head heal heap hear heat heed heel held helm help
hems hens herb herd here hero hers hide high hike hill hilt hind hint hips hire hits hive hoax hold hole holy home hood hoof
hook hoop hoot hope horn hose host hour howl hubs huge hugs hull hump hums hung hunt hurl hurt hush huts hymn icon idea idle
idol inch info inks inns into iron isle itch item jabs jams jars jaws jazz jeer jest jets jigs jobs jogs join joke jolt jots
joys judo jugs jump junk jury just keen keep kelp kept keys kick kids kind king kiss kite kits kiwi knee knew knit knob knot
know lace lack lacy lads lady laid lake lamb lame lamp land lane laps lard lark lash lass last late lava lawn laws lazy lead
leaf leak lean leap leek left legs lend lens lent less lest lets liar lice lick lids lied lies life lift like lily limb lime
limp line link lion lips lisp list live load loaf loan lobe lock loft logo logs lone long look loom loop loot lord lose loss
lost lots loud love lows luck lull lump lung lure lurk lush lute made maid mail main make male mall malt mane many maps mare
mark mash mask mass mast mate mats maze meal mean meat meek meet meld melt memo mend menu mere mesh mess mice mild mile milk
mill mime mind mine mint miss mist mite mitt moan moat mock mode mole monk mood moon moor moss most moth move much muck mugs
mule muse mush must mute myth nags nail name nape naps navy near neat neck need nest nets news newt next nice nine node nods
none nook noon norm nose note noun nuns nuts oaks oars oath oats obey odds odes oils oily okay omen omit once ones only onto
ooze open opts oral orbs ores ouch ours oust outs oval oven over owed owes owls owns pace pack pact pads page paid pail pain
pair pale palm pals pane pans pant park part pass past path pats pave pawn paws pays peak peal pear peas peat peck peek peel
peer pegs pens pest pets pick pier pies pigs pike pile pill pine pink pins pint pipe pits pity plan play plea plod plot ploy
plug plum plus pods poem poet pole poll polo pond pony pool poor pops pork port pose posh post pots pour pray prey prod prop
pros puck puff pull pulp pump puns punt pure push puts quay quit quiz race rack raft rage rags raid rail rain rake ramp rams
rang rank rant rare rash rate rats rave rays read real ream reap rear reed reef reel rely rent rest ribs rice rich ride rife
rift rigs rind ring rink riot ripe rise risk rite road roam roar robe robs rock rode rods role roll roof room root rope rose
rosy rots rows rubs ruby rude rugs ruin rule rump rung runs rush rust ruts sack safe saga sage said sail sake sale salt same
sand sane sang sank saps sash save saws says scan scar seal seam sear seas seat sect seed seek seem seen seep sees self sell
semi send sent sets sewn shed shin ship shoe shop shot show shut sick side sift sigh sign silk sill silo sing sink sips sire
sits site size skid skim skin skip skis slab slam slap sled slew slid slim slip slit slot slow slug slum smog snag snap snob
snow snug soak soap soar sobs sock soda sofa soft soil sold sole solo some song sons soon soot sore sort soul soup sour sown
spam span spar spat sped spin spit spot spun spur stab stag star stay stem step stew stir stop stub stud stun subs such suit
sulk sumo sums sung sunk sure surf swam swan swap sway swim tabs tack tact tags tail take tale talk tall tame tank tans tape
taps tart task taxi teal team tear teas tees teen tell tend tens tent term test text than that thaw them then they thin this
thud thus tick tide tidy tied tier ties tile till tilt time tins tint tiny tips toad toes tofu toga told toll tomb tone tons
took tool tops tore torn toss tour town toys tram trap tray tree trek trim trio trip trot true tuba tube tubs tuck tuft tugs
tuna tune turf turn tusk twig twin type ugly undo unit unto upon urge urns used user uses vain vale vane vary vase vast vats
veal veer veil vein vent verb very vest veto vets vial vice view vile vine visa void vole volt vote vows wade wage wail wait
wake walk wall wand want ward ware warm warn warp wars wart wary wash wasp wave wavy waxy ways weak wear webs weed week weep
weld well went wept were west wets what when whim whip whom wick wide wife wigs wild will wilt wily wind wine wing wink wins
wipe wire wise wish with wits woke wolf womb wood wool word wore work worm worn wove wrap wren writ yard yarn yawn year yell
yelp yoga yolk your zany zeal zero zest zinc zone zoom zoos
`;

const W6 = `
absent accept access across acting action active actual adding admire advice advise affair afford afraid agency agenda almost
always amount anchor animal annual answer anyone anyway appeal appear arrive artist asking aspect assist attach attack attend
autumn avenue awards babies backed badger bakery ballet bamboo banana bandit banker barely barrel basket battle beaker beauty
beaver became become before begins behave behind belong better beyond binder bitter blazer blinds boards bodies boiled boiler
bonnet border boring borrow bottle bottom bought bounce bounty bowled bowler branch brandy breach breads breath breeze bridge
bright brings broken bronze browse bubble bucket buckle budget buffet bundle burden bureau burger buried burner butter button
buyers cactus called camera campus cancel candle canned cannon canopy canvas carbon career carpet carrot carved casual castle
cattle caught caused cellar cement census cereal chance change chapel charge cheers cheese cherry chosen chorus church cinema
circle circus citrus claims clause clever client cliffs climax clinic closed closer closet clothe clouds cloudy clumsy clutch
coarse coasts coffee collar column combat comedy comics coming commit common cooker cookie cooled copied copper corner costly
cotton county couple coupon course cousin covers coward cradle crafty crayon crease create credit crisis critic crowds cruise
crumbs crunch crutch cuddle curfew cursor custom cutter damage dancer danger daring dating dazzle deadly dealer debate decade
decent decide decree deeply defeat defend define degree demand dental depart depend deputy desert design desire detail detect
device devour diesel differ dinner direct divide diving doctor dollar domain donkey donate dotted double dozens dragon drawer
dreamy drench drinks driven driver drying during duster easily eating editor effect effort eighth eleven emblem emerge empire
employ enable ending endure energy engage engine enjoys enough ensure entire entity equals errand escape estate exceed except
excuse exempt exists expand expect expert export expose extend extent fabric facial facing factor fairly fallen family famous
farmer faster father fathom feeble fellow female fennel ferret fierce figure filter finale finger finish fitted flakes flight
floppy flower flying folder follow forbid forced forest forgot formal format former fossil foster fourth freeze frenzy fridge
friend fright fringe frosty frozen fruity funnel future gadget galaxy gallon gamble garage garden garlic gather gentle gently
gerbil ginger giving glance glider global gloomy glossy gloves goblet goblin golden golfer gossip govern grains grapes gravel
grease greasy grocer ground growth guilty guitar gutter hamper hammer handle happen hardly harmed hassle hatred hazard health
heater heaven hectic height helmet helper herbal hermit hidden hiking hinder hockey holder hollow honest hooked hoping horror
hunger hungry hunter hurdle hustle hybrid ignore impact import impose income indeed indoor infant inform injure injury inland
insect insert inside insist intact intend invent invest invite island itself jacket jaguar jersey jigsaw jockey joking jumble
jumper jungle junior kennel kernel kettle kidney kindly kitten knight labels ladder ladies lagoon laptop lastly lately latest
latter launch lawyer layout leader league leaves legend lemons length lesson letter levels lights likely liking limits linear
linger liquid listen litter little lively living lizard loaded locate locker lonely loudly lounge lovely loving lowest luxury
magnet mainly makers manage manner mantle marble margin marine market marrow mascot master matter meadow medium mellow member
memory menace mental mentor merely method middle mighty mildly minded minute mirror misery mitten mobile modern modest moment
monkey mortar mostly mother motion motive muffin murmur muscle museum mussel mutter mutual myself narrow nation native nature
nearby nearly neatly needle nephew nettle newest nibble nicely nimble nobody noodle normal notice notion novice number nutmeg
object obtain occupy offend office oldest online opener openly oppose option orange orchid origin outfit output oyster packed
paddle palace pantry parade parcel pardon parent parish parrot partly pastry patrol patron pebble pencil people pepper period
permit person petrol phrase pickle picnic pigeon pillar pillow pirate planet plants plenty pocket poetry poison police policy
polish polite poster potato powder praise prayer prefer pretty priest prince prison profit prompt proper proven public puddle
pulley punish puppet purple pursue puzzle python rabbit racing racket radish raffle rarely rather rating reader really reason
recall recent recipe record reduce reform refuse regard region relate relief remain remedy remind remote remove render rental
repair repeat report rescue resort result retail retain retire return reveal review reward rhythm ribbon riddle ripple rising
ritual robust rocket rookie rotate rubber rudder ruined runner runway safari safely safety sailor salmon sample saucer saving
saying scared scheme school scroll season second secret sector secure seeing seldom select seller senior sensor series settle
severe shadow shared sheets shield shiver should shower shrimp shrink signal silent silver simple simply singer single sister
sketch skiing slight slogan slowly smooth snooze soccer social socket sodium soften softly solely sought source speech sphere
spider spinal spiral spirit splash spoken sponge sports spouse sprain spread spring sprint sprout square squash squeak squeal
stable stairs stance staple starch starry statue steady stereo sticky stitch stolen strand stream street stress strict stride
strike string stripe strive stroke strong struck studio sturdy submit subtle suburb sudden suffer summer summit sunken sunset
superb supply surely survey swivel symbol system tablet tackle tailor talent tangle tavern teapot temple tenant tender tennis
thirst thirty thorny though thread threat thrill throat throne thrown ticket tickle timber timely tinsel tissue toffee toilet
tomato tongue toucan tracks trader travel treaty trench trophy trucks trusty tumble tunnel turkey turnip turtle twelve
twenty unable unfold unique unless unlike unlock unpack untidy unused upbeat update uphill upload uproar useful vacuum valley
vanish velvet vendor verbal verify vessel victim viewer violin virtue vision visual volume voyage waffle waiter wallet walnut
walrus wander warmth washer wealth weapon weasel weekly weight widely willow winner winter wisdom wizard wobble wonder wooden
worker worthy writer yearly yellow zipper
actors adults agents alarms angles apples arrows badges beards beasts blades blocks brains brakes brands breaks bricks brides
brooms builds cabins cables camels canals chairs chains charms charts cheeks chests chiefs chunks clocks clowns counts courts
cracks crafts cranes crates crowns curves cycles dances diners drains dreams drills drives eagles elbows events faults fences
fields fights flames floors flutes forces frames fruits ghosts giants grades grants graphs groups guards guests guides habits
hearts horses hotels houses humans images issues jewels joints judges knives lasers layers medals melons models months motors
nurses oceans offers onions orders organs owners paints panels papers pearls pedals phones photos pianos pieces pilots places
planes plates points prices prizes queens quotes radios ranges rivers robots routes rulers salads sauces scales scenes scores
scouts shapes shares sharks shells shirts shores shouts skates skills skirts slices slides smells smiles snacks snails snakes
sounds spaces sparks spoons stamps stands stares starts states steaks stones stools stores storms stoves strips styles tables
tastes themes things thinks thumbs tigers titles toasts tokens topics towels towers traces trades trails trains treats trends
trials tribes tricks trusts tulips uncles unions values videos visits voices wagons waists wastes whales wheels wishes wolves
worlds wounds wrists writes zebras
baking burned camped caring chased cleans cooked danced failed filled fished fixing folded formed gained hiding hunted
jumped kicked landed laughs leaned lifted listed locked looked missed moving opened picked played poured pulled pushed raised
rained rested riding rolled rushed sailed seated served shaped smiled solved stared stayed talked tasted tested timing tossed
turned typing voting waited walked wanted warned washed waving wished worked yelled
`;

const W7 = `
ability absence account achieve acrobat actress address advance against airline airport already amazing ancient animals
another antique anxiety anybody anytime apology apricot arrival article artwork athlete attempt attract auction average awkward
backing badgers balance balcony bandage banking banquet bargain barrier battery bearing beating because bedroom beehive beneath
benefit berries between bicycle billion biscuit bizarre blanket blender blossom boredom bottles bouquet bowling bracket brother
brought browser buffalo builder burglar butcher cabbage cabinet calcium camping capable capital captain caption caravan careful
carrier cartoon carving cashier catcher caution ceiling central century ceramic certain chamber channel chapter charity charter
chicken chimney circuit citizen clarify classic cleaner climate closely clothes cluster coastal coconut collect college comfort
command comment compact company compare compass compete complex concept concern concert conduct confirm connect consent consist
contact contain content contest context control convert cooking correct costume cottage council counter country courage crackle
cracker crawled creator cricket crimson crowded crystal cuisine culture cupcake curious current curtain cushion custard customs
cyclist dancing dashing daytime dealing decided declare decline default deficit deliver density deposit desktop dessert destroy
develop diamond digital discuss disease dislike display distant divided dolphin drawing dreamer dressed dresser driving dropped
drought dynamic eagerly earlier earning earring eastern economy edition elastic elderly element elevate emerald emotion endless
engaged entered episode equally erosion essence evening evident examine example excited exclude execute exhibit expense explain
explore express extreme factory faculty failure fashion fastest feather feature federal feeling festive fiction fifteen fighter
finally finance finding fishing fitness flannel flipper florist flowers folding foliage football forever formula fortune forward
fossils founder fragile freedom freezer freight friends funeral furnace furious gallery garbage garment gateway general genetic
genuine gesture getting giraffe glimpse glitter goggles gorilla gradual granite graphic gravity greatly grizzly grocery habitat
haircut halfway hallway hammock handful hanging happily harmony harvest hatchet heading healthy hearing heating heavily helpful
heroine herring highway history holiday hopeful horizon hostile housing however hundred hunting husband hydrant iceberg illness
imagine imitate impress improve include initial insight inspire install instant instead intense involve islands jasmine javelin
jealous jogging journal journey jukebox justice kingdom kitchen kittens knights knitted lantern largely laundry lawyers leaders
leading leather lecture legally leisure lengthy leopard lettuce library lighter limited linking listing literal lobster locally
logical longest lottery luggage machine magical mailbox mammoth manager mandate mansion marbles married massive maximum meaning
measure medical meeting melting mention message methods migrant million mindful mineral minimum minutes miracle mission mistake
mixture monarch monitor monster monthly morning musical mustard mystery natural neither nervous network neutral newborn nightly
nothing novelty nowhere nursery oatmeal obscure observe obvious octopus officer opening operate opinion optical orchard organic
ostrich outdoor outside overall overlap paddock painful painter panther parking partial partner passage passion passive pasture
patient pattern payment peacock peanuts pelican penguin pension percent perfect perform perhaps persist picture pilgrim pinball
pioneer pirates plaster plastic playful pleased plumber pointed popcorn popular portion postage postman pottery poultry poverty
powered prairie precise predict premier premium prepare present pretend prevent primary printer privacy private problem proceed
process produce product profile project promise promote protect protein proverb provide publish pudding pumpkin puzzled pyramid
qualify quality quarter quickly quietly radical railway rainbow rapidly reading reality receipt receive recycle reflect refresh
refusal regular related release remains removal replace request require reserve resolve respect respond restore reunion revenue
reverse revival rhubarb roadway roaming rooster routine rubbish running rushing sailing sandals sardine satisfy sausage scatter
scenery scholar science scooter scratch seafood seaside seconds section seeking segment serious servant service session setting
seventh several shampoo shelter sheriff shipped shorter shortly showing shuffle sibling sighted similar sincere singing sitting
sixteen skating skilled slipper smaller smarter snorkel society soldier someone speaker special species spinach sponsor spotted
squeeze stadium stapler station stealth sticker stomach storage strange stretch striker student studied subject succeed success
suggest summary sunbeam sunrise support suppose supreme surface surgeon surplus survive suspect sustain sweater swimmer symptom
tadpole teacher tearful teenage tension texture therapy thinker thirsty thought thunder tickets tightly toaster topping tornado
tourism tourist traffic tragedy trainer transit treetop trellis tribute trickle trolley trouble trumpet tuition turbine twisted
typical unhappy uniform unknown unusual upgrade upright useless utility vacancy vanilla variety various vehicle venture version
veteran victory village vinegar violent virtual visible visitor vitamin voucher walking wanting warfare warning warrior washing
weather website wedding weekday weekend welcome welfare western whisker whistle whoever willing windows winning wishing without
witness working workout worried wrapped writing written
painted planted printed started treated created trained retains tonight garnish parsnip spinner sternly
`;

const split = (s: string): string[] => s.split(/\s+/).filter(Boolean);

export const WORDS_BY_LEN: Record<number, string[]> = {
  3: split(W3),
  4: split(W4),
  5: FIVE_ALL,
  6: split(W6),
  7: split(W7).filter((w) => w.length === 7),
};

let dict: Set<string> | null = null;

/** All dictionary words (lower case). Built once on first use. */
export function getDictionary(): Set<string> {
  if (!dict) {
    dict = new Set<string>();
    for (const list of Object.values(WORDS_BY_LEN)) for (const w of list) dict.add(w);
  }
  return dict;
}

export const isWord = (w: string): boolean => getDictionary().has(w.toLowerCase());
