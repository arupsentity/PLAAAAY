/**
 * Curated synonym questions: word | closest synonym | three hand-picked non-synonyms.
 * Distractors are chosen per entry (often opposites or unrelated words) so no option
 * other than the synonym can reasonably be argued to mean the same thing.
 */
export interface SynonymItem {
  word: string;
  answer: string;
  wrong: [string, string, string];
}

const RAW = `
big|large|tiny,quiet,early
small|little|heavy,loud,brave
happy|cheerful|angry,sleepy,hungry
sad|unhappy|proud,hungry,lucky
fast|quick|slow,heavy,quiet
begin|start|finish,borrow,gather
angry|furious|calm,tired,shy
brave|courageous|timid,clever,wealthy
clever|intelligent|foolish,lazy,noisy
rich|wealthy|poor,kind,sharp
tired|weary|lively,nervous,rapid
cold|chilly|warm,dry,loud
easy|simple|difficult,distant,hollow
hard|difficult|simple,cheap,hollow
shut|close|open,push,throw
buy|purchase|sell,borrow,deliver
choose|select|refuse,finish,return
help|assist|hinder,follow,explain
answer|reply|question,request,signal
shout|yell|whisper,sing,wave
stare|gaze|blink,nod,frown
smile|grin|frown,cry,sigh
laugh|chuckle|weep,groan,yawn
hide|conceal|reveal,display,collect
show|display|conceal,swallow,borrow
gift|present|loan,debt,bill
mistake|error|success,truth,fact
silent|quiet|noisy,rough,brief
noisy|loud|calm,silent,soft
damp|moist|dry,firm,empty
odd|strange|normal,usual,plain
fix|repair|break,damage,lose
build|construct|demolish,ignore,sell
destroy|ruin|create,protect,repair
protect|guard|attack,abandon,expose
danger|peril|safety,comfort,luck
journey|trip|home,rest,arrival
fear|dread|courage,joy,calm
calm|peaceful|anxious,noisy,frantic
polite|courteous|rude,clumsy,lazy
rude|impolite|gracious,kind,modest
kind|caring|cruel,harsh,selfish
cruel|heartless|gentle,kind,merciful
huge|enormous|tiny,slim,narrow
famous|renowned|unknown,humble,ordinary
ancient|old|modern,recent,fresh
correct|right|wrong,false,mistaken
wrong|incorrect|accurate,exact,proper
fake|counterfeit|genuine,authentic,real
honest|truthful|deceitful,sneaky,sly
sly|cunning|naive,frank,open
dull|boring|exciting,thrilling,lively
exciting|thrilling|boring,tedious,dull
tasty|delicious|bland,stale,rotten
dirty|filthy|clean,spotless,tidy
clean|spotless|grubby,messy,dusty
messy|untidy|neat,orderly,tidy
scared|afraid|bold,fearless,relaxed
shy|timid|confident,bold,outgoing
eager|keen|reluctant,unwilling,bored
empty|vacant|full,crowded,packed
far|distant|near,nearby,adjacent
wide|broad|narrow,thin,slim
thin|slender|stout,plump,chubby
strong|powerful|weak,feeble,frail
weak|feeble|mighty,sturdy,robust
dark|gloomy|bright,sunny,radiant
bright|brilliant|dim,gloomy,faint
wise|sensible|foolish,silly,reckless
silly|foolish|sensible,wise,serious
rare|scarce|common,plentiful,abundant
often|frequently|rarely,seldom,never
maybe|perhaps|certainly,definitely,never
sure|certain|doubtful,unsure,hesitant
jump|leap|crawl,slide,sink
throw|toss|catch,grab,drop
grab|seize|release,drop,offer
pull|tug|push,shove,press
push|shove|pull,drag,tug
cry|weep|laugh,giggle,cheer
sleep|slumber|wake,rise,work
child|youngster|adult,elder,parent
friend|companion|rival,enemy,stranger
enemy|foe|ally,friend,partner
quarrel|argument|agreement,truce,chat
story|tale|fact,rule,list
ill|unwell|healthy,fit,well
vanish|disappear|appear,emerge,arrive
leave|depart|arrive,stay,remain
stay|remain|leave,depart,quit
gather|collect|scatter,spread,spill
nervous|anxious|relaxed,calm,carefree
cheap|inexpensive|costly,pricey,dear
costly|expensive|cheap,free,affordable
woods|forest|desert,meadow,beach
stone|rock|sand,soil,clay
shake|tremble|steady,rest,settle
`;

export const SYNONYMS: SynonymItem[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [word, answer, wrong] = line.trim().split('|');
    const w = wrong.split(',');
    return { word, answer, wrong: [w[0], w[1], w[2]] };
  });
