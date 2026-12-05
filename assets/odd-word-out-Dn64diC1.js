import{r as u,j as o}from"./react-C0c7sbta.js";import{d as v,S,H as x,C as W,F as j,G as C}from"./ui-DcuO1R7D.js";import{b as R}from"./hooks-eUFq9srx.js";import{e as T,s as M}from"./rng-D5nLDknb.js";/* empty css             */const O=`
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
`,w=O.trim().split(`
`).map(n=>{const[r,s,t,l]=n.trim().split("|"),e=s.split(",");return{category:r,members:[e[0],e[1],e[2]],odd:t,note:l}}),y=12;function E(){const n=[],r=new Set;for(const s of T(w,w.length)){const t=[...s.members,s.odd].map(l=>l.toLowerCase());if(!r.has(s.odd.toLowerCase())&&(t.forEach(l=>r.add(l)),n.push({set:s,options:M([...s.members,s.odd])}),n.length===y))break}return n}function A({onFinish:n,best:r}){const[s]=u.useState(E),[t,l]=u.useState(0),[e,p]=u.useState(null),[c,k]=u.useState(0),m=u.useRef(!1),i=s[t],d=s.length,g=a=>{e||m.current||(p(a),a===i.set.odd&&k(h=>h+1))},f=()=>{if(!(!e||m.current)){if(t+1>=d){m.current=!0,n({score:c,display:`${c} / ${d}`,title:c===d?"Perfect round":c>=d*.75?"Well spotted":"Round complete",detail:`You picked out the odd word in ${c} of ${d} sets.`});return}l(t+1),p(null)}};R(a=>{const h=Number(a.key);!e&&h>=1&&h<=4?g(i.options[h-1]):e&&(a.key==="Enter"||a.key===" ")&&!(a.target instanceof HTMLButtonElement)&&(a.preventDefault(),f())});const b=e===i.set.odd;return o.jsxs(S,{gap:12,children:[o.jsx(x,{items:[["Round",`${t+1} / ${d}`],["Score",c],["Best",r!==null?`${r} / ${y}`:"—"]]}),o.jsx("p",{className:"wd-small",children:"Three of these belong together. Which one does not?"}),o.jsx(W,{options:i.options,render:a=>a,onPick:a=>g(a),disabled:!!e,stateOf:a=>e?a===i.set.odd?"ok":a===e?"bad":void 0:void 0}),o.jsx(j,{kind:e?b?"ok":"bad":"info",children:e?b?"Correct":`Not quite: the odd one was ${i.set.odd}`:" "}),o.jsx("div",{className:"wd-card",style:{minHeight:88,fontSize:"1rem",fontWeight:500,visibility:e?"visible":"hidden"},children:o.jsxs("div",{children:[o.jsx("div",{style:{fontWeight:650,fontSize:"1.2rem"},children:i.set.category}),o.jsxs("div",{children:[i.set.members.join(", "),". Odd one out: ",i.set.note,"."]})]})}),o.jsx(C,{variant:"primary",onClick:f,disabled:!e,children:t+1>=d?"See result":"Next"})]})}const $=v({Component:A,scoreOrder:"higher",content:{intro:`Odd Word Out shows four words. Three of them share something clear, such as being birds, metals or ways to cook, and one does not belong.

There are 12 sets in a game and no clock, so you can take a moment to think. After each answer the shared category is revealed with a short explanation.`,howTo:["Read all four words before choosing.","Work out what three of them have in common.","Tap the word that does not fit the group.","Read the category and explanation, then press Next.","Finish all 12 sets to see your score."],scoring:"One point for each set where you pick the odd word, out of 12. Higher is better.",why:"Grouping words is about spotting the most natural link, not just any link. Some sets include a tempting near-miss, such as a bat among birds, so it pays to check what each thing really is.",tips:['Try naming the group out loud: "these are all…". If it works for three, the fourth is your answer.',"Watch for look-alikes from a neighbouring group, such as a fruit among vegetables or a moon among planets.","There is no time limit, so double-check before you tap.","Read the explanations; the same kinds of trap come up again."],controls:"Tap or click a word. Keyboard: keys 1 to 4 to answer, Enter or Space for Next."}});export{$ as default};
