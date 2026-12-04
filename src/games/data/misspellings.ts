/**
 * Correct spelling | common misspelling. Only words spelt identically in British and
 * American English, and no misspelling is itself a real word.
 */
const RAW = `
necessary|neccessary
separate|seperate
definitely|definately
accommodate|accomodate
receive|recieve
believe|beleive
argument|arguement
embarrass|embarass
tomorrow|tommorow
beginning|begining
calendar|calandar
rhythm|rythm
weird|wierd
friend|freind
guarantee|garantee
library|libary
government|goverment
environment|enviroment
restaurant|restaraunt
existence|existance
independent|independant
address|adress
business|buisness
committee|commitee
conscious|concious
disappear|dissapear
disappoint|dissapoint
gauge|guage
harass|harrass
immediately|immediatly
knowledge|knowlege
occasion|ocassion
possession|posession
privilege|priviledge
pronunciation|pronounciation
questionnaire|questionaire
recommend|reccomend
succeed|succed
surprise|suprise
until|untill
vacuum|vaccum
piece|peice
achieve|acheive
ceiling|cieling
foreign|foriegn
height|heigth
leisure|liesure
noticeable|noticable
parallel|paralell
publicly|publically
referred|refered
relevant|relevent
secretary|secratary
sincerely|sincerly
truly|truely
twelfth|twelth
accidentally|accidentaly
apparent|apparant
basically|basicly
cemetery|cemetary
curiosity|curiousity
desperate|desparate
dilemma|dilema
discipline|disipline
eighth|eigth
exaggerate|exagerate
familiar|familar
fascinate|facinate
grammar|grammer
hygiene|hygeine
interrupt|interupt
maintenance|maintainance
millennium|millenium
miniature|miniture
mischievous|mischievious
misspell|mispell
occurred|occured
opportunity|oppurtunity
perseverance|perseverence
persistent|persistant
preferred|prefered
receipt|reciept
religious|religous
schedule|schedual
siege|seige
tongue|tounge
vegetable|vegtable
villain|villian
visible|visable
wherever|whereever
acquire|aquire
bizarre|bizzare
colleague|collegue
conscience|concience
liaison|liason
especially|expecially
temperature|temprature
interesting|intresting
different|diffrent
probably|probly
column|colum
February|Febuary
Wednesday|Wensday
`;

export interface SpellPair {
  right: string;
  wrong: string;
}

export const SPELL_PAIRS: SpellPair[] = RAW.trim()
  .split('\n')
  .map((l) => {
    const [right, wrong] = l.trim().split('|');
    return { right, wrong };
  });
