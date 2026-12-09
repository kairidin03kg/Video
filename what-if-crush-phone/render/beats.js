// Storyboard: every beat = one line of VO + what is on screen.
// S({...}) sets persistent state (bg, cast, grade, day, bat, music), B(text, {...}) adds a beat.
// who: 'nar' narrator | character id (their voice + lip sync)
const beats = [];
let state = {};
function S(o) { state = Object.assign({}, state, o); }
function B(text, o = {}) { beats.push(Object.assign({ who: 'nar' }, state, o, { text })); }
const C = (...a) => a; // cast list helper: 'id:x:expr:pose'

// ============ COLD OPEN ============
S({ sec: 'hook', bg: 'class', grade: 'warm', music: 'mystery', day: null, bat: null,
    cast: C('maya:0.5:n:back'), cam: 'close:maya' });
B("It's third period, and you're staring at the back of Maya Reyes's head again.", { cam: 'push:maya', cast: C('maya:0.5:n:back', 'c1:0.2:n:sitback', 'c2:0.8:n:sitback') });
B("Then your eyes start to sting.", { fx: 'glitch', cam: 'close:maya' });
B("The air above her shoulder flickers, like an old TV warming up, and a rectangle of light opens in front of you.", { scr: { k: 'boot', on: 'maya' }, fx: 'glitch' });
B("It's a phone screen. Her phone screen.", { scr: { k: 'lock', on: 'maya' }, sfx: 'pop' });
B("You can see her lock screen. A drawing of a little orange fox.", { scr: { k: 'lock', on: 'maya', zoom: 1 }, cam: 'screen' });
B("You can see her battery. Sixty-two percent.", { scr: { k: 'lock', on: 'maya', batt: 62, hl: 'batt' }, cam: 'screen' });
B("And you can see what she's typing to her best friend Jess, right now, under her desk.", { scr: { k: 'chat', on: 'maya', to: 'Jess', msgs: [] }, cam: 'screen' });
B("\"ok don't freak out. i think i like someone in this class.\"", { scr: { k: 'chat', on: 'maya', to: 'Jess', type: "ok don't freak out. i think i like someone in this class." }, cam: 'screen', sfx: 'type' });
B("The three dots pulse. She types one letter. T. Then she deletes it.", { scr: { k: 'chat', on: 'maya', to: 'Jess', msgs: ["ok don't freak out. i think i like someone in this class."], draft: 'T', del: true }, cam: 'screen', sfx: 'type' });
B("There are four people in this class whose names start with T. One of them is your best friend.", { bg: 'class', cam: 'wide', cast: C('c1:0.18:n:sit', 'c3:0.4:n:sit', 'c2:0.62:n:sit', 'theo:0.84:h:sit'), tags: ['TYLER', 'TASHA', 'TREVOR', 'THEO'] });
B("You can see your crush's phone screen. And you have no idea what that T means.", { cast: C('you:0.5:x:stand'), cam: 'close:you', fx: 'zoomhit', sfx: 'boom' });
B("What if you could see your crush's phone screen?", { bg: 'title', cast: [], title: true, sfx: 'whoosh', music: 'title' });

// ============ HOW IT STARTED ============
S({ sec: 'start', bg: 'cafe', grade: 'warm', music: 'light', day: 0, cast: C('you:0.5:n:stand'), cam: 'med:you' });
B("It started yesterday, in the cafeteria. You dropped your phone face-first onto the floor.", { cast: C('you:0.5:x:drop', 'c4:0.2:n:sit', 'c5:0.82:n:sit'), anim: 'drop', sfx: 'crack' });
B("The screen cracked into a perfect spiderweb. Thirty-one cracks.", { bg: 'black', cast: [], prop: 'crackedphone', pop: '31 CRACKS' });
B("And right in the middle, one tiny spot of light that never turns off. Not even when the phone is off.", { bg: 'black', cast: [], prop: 'crackedphone', propGlow: 1, cam: 'pushprop' });
B("That night, at 3:33 in the morning, it buzzed.", { bg: 'bed', grade: 'night', cast: C('you:0.42:n:sleep'), pop: '3:33 AM', sfx: 'buzz' });
B("A notification from an app you never installed. One word. Look.", { bg: 'bed', grade: 'night', cast: C('you:0.42:x:bedsit'), scr: { k: 'notif', on: 'you', title: 'UNKNOWN APP', body: 'LOOK.' }, cam: 'screen', sfx: 'pop' });
B("So this morning, you did.", { bg: 'class', grade: 'warm', day: 1, bat: 100, cast: C('you:0.5:d:stand'), cam: 'close:you' });

// ============ THE RULES ============
S({ sec: 'rules', bg: 'class', day: 1, bat: 100, cast: C('dunn:0.5:n:stand'), cam: 'wide' });
B("By lunch, you've figured out the rules.", { cast: C('you:0.5:s:stand'), cam: 'med:you', pop: 'THE RULES' });
B("Rule one. You have to look at the person, and think their name.", { cast: C('you:0.3:d:stand', 'c2:0.7:n:stand'), pop: 'RULE 1', cam: 'wide' });
B("Then their screen opens above their head, like a little glowing window.", { cast: C('you:0.3:h:stand', 'c2:0.7:n:stand'), scr: { k: 'lock', on: 'c2', fox: false }, sfx: 'pop' });
B("Rule two. You can look, but you can't touch.", { pop: 'RULE 2', cast: C('you:0.32:d:point', 'dunn:0.66:n:stand'), scr: { k: 'chess', on: 'dunn' } });
B("You find this out by trying to scroll Mr. Dunn's screen in the middle of history.", { cast: C('you:0.4:d:poke', 'dunn:0.62:n:stand'), scr: { k: 'chess', on: 'dunn' }, cam: 'med:dunn' });
B("To Mr. Dunn, it looks like you're poking the air in front of his face.", { cast: C('you:0.4:g:poke', 'dunn:0.62:x:stand'), cam: 'close:dunn' });
B("He writes something down. It's your name.", { cast: C('dunn:0.5:a:write'), cam: 'close:dunn', pop: 'DETENTION' });
B("Rule three. Every screen you open costs your own phone one percent of battery.", { pop: 'RULE 3', bat: 99, prop: 'yourphone', bg: 'black', cast: [], batFlash: 1 });
B("You start looking anyway.", { cast: C('you:0.5:s:stand'), cam: 'close:you', bat: 97 });
B("Mr. Dunn is playing chess under his desk. He's losing to someone called Bella, age eight.", { cast: C('dunn:0.5:w:sitdesk'), scr: { k: 'chess', on: 'dunn', opp: 'Bella_age8' }, cam: 'med:dunn', bat: 96 });
B("He has lost to Bella fourteen times this week.", { cast: C('dunn:0.5:sad:sitdesk'), scr: { k: 'chess', on: 'dunn', opp: 'Bella_age8', lost: 14 }, pop: 'LOSSES: 14' });
B("Principal Okafor is googling \"what does aura mean, teens.\"", { bg: 'hall', cast: C('okafor:0.5:w:stand'), scr: { k: 'search', on: 'okafor', q: 'what does aura mean, teens' }, cam: 'med:okafor', bat: 95 });
B("At the assembly that afternoon he tells the whole school they have \"big aura energy.\"", { bg: 'assembly', cast: C('okafor:0.5:h:armsup'), cam: 'wide', crowd: 1 });
B("Four hundred people die inside at the same time.", { bg: 'assembly', cast: C('okafor:0.5:h:armsup'), crowd: 1, crowdExpr: 'cringe', pop: '400', cam: 'crowd' });
B("And Theo, your best friend since second grade, is on two percent battery.", { bg: 'hall', cast: C('theo:0.5:l:talk'), scr: { k: 'battery', on: 'theo', batt: 2 }, cam: 'med:theo', bat: 94 });
B("Theo is always on two percent. You've known him for nine years, and you have never once seen him above eleven.", { bg: 'hall', cast: C('theo:0.38:l:talk', 'you:0.66:h:stand'), scr: { k: 'battery', on: 'theo', batt: 2 }, pop: 'MAX EVER: 11%' });

// ============ LEARNING MAYA ============
S({ sec: 'learn', bg: 'class', grade: 'warm', music: 'light', day: 2, bat: 90, cast: C('maya:0.5:n:sitdesk'), cam: 'med:maya' });
B("By the end of the week, you know more about Maya than you learned in two years of sitting behind her.", { day: 5, cast: C('maya:0.45:n:draw', 'you:0.72:s:sitdesk'), cam: 'wide' });
B("She listens to one band, over and over. Paper Lanterns.", { scr: { k: 'music', on: 'maya', artist: 'Paper Lanterns', songs: ['Lighthouse Song', 'Paper Moon', 'Small Hours', 'Foxglove'] } });
B("They have four thousand monthly listeners. She has a playlist called \"songs for drawing in the rain.\"", { scr: { k: 'music', on: 'maya', artist: 'songs for drawing in the rain', listeners: '4,012 monthly listeners', songs: ['Lighthouse Song', 'Paper Moon', 'Small Hours', 'Foxglove'] }, cam: 'screen' });
B("She draws foxes. Every night, at exactly two in the morning, she posts one to an account called foxlight.", { bg: 'bed', grade: 'night', cast: C('maya:0.45:h:draw'), scr: { k: 'profile', on: 'maya', name: '@foxlight', followers: 31 }, pop: '2:00 AM' });
B("It has thirty-one followers. Nobody at school knows it's her.", { bg: 'bed', grade: 'night', cast: C('maya:0.45:h:draw'), scr: { k: 'profile', on: 'maya', name: '@foxlight', followers: 31 }, cam: 'screen' });
B("And in her notes app, there's a list called \"Things I'm scared of.\" One. Deep water. Two. Moths. Three. Being average.", { scr: { k: 'notes', on: 'maya', title: "Things I'm scared of", items: ['1. deep water', '2. moths', '3. being average'] }, cam: 'screen' });
B("You read that list eleven times.", { cast: C('you:0.5:w:sitdesk'), cam: 'close:you', pop: '×11', bat: 81 });

// ============ THE SHIRT ============
S({ sec: 'shirt', bg: 'hall', grade: 'warm', music: 'happy', day: 6, bat: 80, cam: 'wide' });
B("On Monday, you just happen to be wearing a Paper Lanterns shirt.", { cast: C('you:0.5:s:walk', 'c1:0.15:n:stand', 'c5:0.85:n:stand'), shirt: 'PL', cam: 'med:you' });
B("You ordered it Thursday at midnight. With overnight shipping, it cost forty-one dollars.", { cast: C('you:0.5:s:stand'), shirt: 'PL', pop: '$41', sub: 'OVERNIGHT SHIPPING', cam: 'close:you' });
B("Maya stops dead in the hallway.", { cast: C('maya:0.35:x:stand', 'you:0.65:s:stand'), shirt: 'PL', sfx: 'record' });
B("Wait. You know Paper Lanterns?", { who: 'maya', cast: C('maya:0.35:x:talk', 'you:0.65:s:stand'), shirt: 'PL', cam: 'med:maya' });
B("Know them? \"Lighthouse Song\" is basically my whole personality.", { who: 'you', cast: C('maya:0.35:h:stand', 'you:0.65:s:talk'), shirt: 'PL', cam: 'med:you' });
B("You learned the name of that song fourteen hours ago.", { cast: C('you:0.5:g:stand'), shirt: 'PL', cam: 'close:you', pop: '14 HOURS AGO' });
B("She talks to you for six minutes and forty seconds.", { cast: C('maya:0.38:h:talk', 'you:0.62:h:stand'), shirt: 'PL', timer: [0, 400] });
B("That's six minutes and thirty-nine seconds longer than she has ever talked to you.", { cast: C('maya:0.38:l:talk', 'you:0.62:h:stand'), shirt: 'PL', pop: '+6:39' });
B("And the second she turns the corner, her screen lights up. She's texting Jess.", { cast: C('maya:0.7:h:phone'), scr: { k: 'chat', on: 'maya', to: 'Jess', msgs: [] }, cam: 'med:maya' });
B("\"HE KNOWS PAPER LANTERNS???\"", { cast: C('maya:0.5:l:phone'), scr: { k: 'chat', on: 'maya', to: 'Jess', type: 'HE KNOWS PAPER LANTERNS???' }, cam: 'screen', sfx: 'type' });

// ============ THE GOOD DAYS ============
S({ sec: 'good', grade: 'warm', music: 'happy', bat: 70 });
B("So you keep going.", { bg: 'hall', cast: C('you:0.5:s:walk'), cam: 'med:you' });
B("On day seven, she googles \"best tacos near me\" in fourth period.", { day: 7, bg: 'class', cast: C('maya:0.5:w:sitdesk'), scr: { k: 'search', on: 'maya', q: 'best tacos near me' } });
B("At lunch, you just happen to have two extra tacos.", { bg: 'cafe', cast: C('you:0.4:s:taco', 'maya:0.62:l:stand'), pop: 'TACOS ×2', sfx: 'ding' });
B("On day eight, her screen says she's terrified of tomorrow's chemistry quiz. Chapter nine.", { day: 8, bg: 'class', cast: C('maya:0.5:w:sitdesk'), scr: { k: 'chat', on: 'maya', to: 'Jess', msgs: ['chem quiz tmrw. chapter 9. im gonna die'] } });
B("That afternoon you ask if she wants to study. Chapter nine. What a coincidence.", { bg: 'class', cast: C('you:0.4:s:book', 'maya:0.62:h:sitdesk'), pop: 'CHAPTER 9' });
B("On day ten, a moth lands on her locker and she freezes like a statue.", { day: 10, bg: 'hall', cast: C('maya:0.45:x:freeze'), prop: 'moth', cam: 'med:maya', sfx: 'flutter' });
B("You calmly trap it under a cup and carry it outside.", { bg: 'hall', cast: C('maya:0.35:x:freeze', 'you:0.6:d:cup'), prop: 'moth' });
B("She calls you \"Moth Guy.\" It's the best nickname you've ever had.", { bg: 'hall', cast: C('maya:0.38:l:stand', 'you:0.62:h:stand'), pop: 'MOTH GUY', fx: 'hearts' });
B("Your phone is charging three times a day now. You don't care.", { bg: 'black', cast: [], prop: 'yourphone', bat: 23, propGlow: 2 });
B("For the first time in your life, you always know exactly the right thing to say.", { bg: 'hall', cast: C('you:0.5:s:walk'), cam: 'med:you', bat: 61 });
B("But on day eleven, you open a screen you didn't mean to open.", { day: 11, bg: 'hall', cast: C('you:0.5:x:stand'), cam: 'push:you', fx: 'glitch', sfx: 'boom', music: 'tension' });

// ============ THE MIRROR ============
S({ sec: 'mirror', bg: 'hall', grade: 'neutral', music: 'tension', day: 11, bat: 58 });
B("Brandon Cole. Varsity soccer. Two thousand followers. Teeth like a toothpaste commercial.", { cast: C('brandon:0.5:s:walk'), cam: 'med:brandon', fx: 'sparkle', sfx: 'ting', tag1: 'BRANDON COLE' });
B("You look at him for half a second too long, and his screen pops open.", { cast: C('brandon:0.5:s:stand'), scr: { k: 'boot', on: 'brandon' }, sfx: 'pop' });
B("He's on Maya's profile. Then he opens his music app. He types \"Paper Lanterns.\" He saves every single song. Then he opens his notes.", { cast: C('brandon:0.5:s:phone'), scr: { k: 'search', on: 'brandon', q: 'Paper Lanterns', saved: true }, cam: 'screen' });
B("Winter Formal plan. Step one. Learn \"Lighthouse Song\" on guitar. Step two. Ask Maya on Friday.", { cast: C('brandon:0.5:s:phone'), scr: { k: 'notes', on: 'brandon', title: 'WINTER FORMAL PLAN', items: ['1. learn Lighthouse Song on guitar', '2. ask Maya friday'] }, cam: 'screen' });
B("For a second, you're furious. He doesn't even like that band. He's faking it.", { cast: C('you:0.5:a:stand'), cam: 'close:you', grade: 'red' });
B("He's pretending to love the things she loves, just to get her attention.", { cast: C('you:0.35:a:stand', 'brandon:0.68:s:walk'), grade: 'red' });
B("Then you look down at your forty-one dollar shirt.", { cast: C('you:0.5:g:lookdown'), shirt: 'PL', cam: 'shirt', music: 'stop', pop: '$41' });
B("You decide not to think about that.", { cast: C('you:0.5:g:stand'), shirt: 'PL', cam: 'med:you' });

// ============ THE KID WHO KNOWS THINGS ============
S({ sec: 'knows', bg: 'class', grade: 'warm', music: 'happy', day: 14, bat: 50 });
B("On day fourteen, Mr. Dunn's screen shows a pop quiz he hasn't handed out yet.", { cast: C('dunn:0.5:s:stand'), scr: { k: 'quiz', on: 'dunn' } });
B("You get a hundred. Theo gets a hundred too, because you whisper every answer.", { cast: C('you:0.38:s:sitdesk', 'theo:0.64:x:sitdesk'), pop: '100%' });
B("Theo has never gotten a hundred on anything. He makes the teacher sign it.", { cast: C('theo:0.4:l:paper', 'dunn:0.65:w:write'), pop: 'SIGNED ✓' });
B("On day sixteen, two seniors are texting \"after school, behind the bleachers.\"", { day: 16, bg: 'hall', cast: C('c3:0.35:a:phone', 'c6:0.65:a:phone'), scr: { k: 'chat', on: 'c3', to: 'Marcus', msgs: ['after school. behind the bleachers.'] } });
B("You tell Coach Harris. The fight never happens. Nobody knows why.", { bg: 'hall', cast: C('you:0.35:d:talk', 'coach:0.65:x:stand') });
B("On day nineteen, you win the school trivia night alone, because the questions are on the host's phone.", { day: 19, bg: 'assembly', cast: C('you:0.5:h:trophy'), crowd: 1, pop: 'WINNER', fx: 'confetti', sfx: 'cheer' });
B("By day twenty, people have a name for you. The kid who knows things.", { day: 20, bg: 'hall', cast: C('c1:0.15:x:point', 'you:0.5:s:walk', 'c5:0.85:x:point'), pop: 'THE KID WHO KNOWS THINGS' });
B("You like it. You like it a lot.", { bg: 'hall', cast: C('you:0.5:s:stand'), cam: 'close:you' });

// ============ WHAT EVERYONE IS HIDING ============
S({ sec: 'hiding', bg: 'cafe', grade: 'warm', music: 'light', day: 22, bat: 40 });
B("On day twenty-two, Theo is doing his impression of the lunch lady. It's the best one he's ever done.", { cast: C('c4:0.2:l:sit', 'theo:0.45:l:armsup', 'you:0.7:l:sit') });
B("The whole table is crying laughing.", { cast: C('c4:0.2:l:sit', 'theo:0.45:l:armsup', 'you:0.7:l:sit', 'c5:0.88:l:sit'), sfx: 'laugh' });
B("And above his head, on two percent, he's searching: \"how long does chemo take to work.\"", { grade: 'cold', music: 'sad', cast: C('theo:0.5:l:armsup'), scr: { k: 'search', on: 'theo', q: 'how long does chemo take to work', batt: 2 }, sfx: 'drop' });
B("Then: \"can you visit someone in the hospital after 8 pm.\"", { grade: 'cold', music: 'sad', cast: C('theo:0.5:h:stand'), scr: { k: 'search', on: 'theo', q: 'can you visit someone in the hospital after 8 pm', batt: 2 }, cam: 'screen' });
B("Theo's dad is sick. Theo hasn't told anyone. Not even you.", { grade: 'cold', music: 'sad', cast: C('theo:0.5:h:stand'), cam: 'close:theo' });
B("You could say something. But how would you know? So you laugh at the lunch lady voice, with everybody else.", { grade: 'cold', music: 'sad', cast: C('theo:0.38:l:armsup', 'you:0.66:sadlaugh:sit') });
B("On day twenty-four, your dad makes a pun at dinner.", { day: 24, bg: 'home', grade: 'warm', music: 'light', cast: C('dad:0.4:h:sitdesk', 'you:0.68:n:sitdesk') });
B("I'm reading a book about anti-gravity. I just can't put it down.", { who: 'dad', bg: 'home', grade: 'warm', cast: C('dad:0.4:l:talk', 'you:0.68:n:sitdesk'), cam: 'med:dad', sfx: 'rimshot' });
B("Above his head, there's an email. \"Thank you for applying. Unfortunately.\" It's the fourteenth one this month.", { bg: 'home', grade: 'cold', music: 'sad', cast: C('dad:0.5:h:sitdesk'), scr: { k: 'mail', on: 'dad', n: 14 } });
B("Your dad lost his job six weeks ago. He still puts on a tie every morning.", { bg: 'home', grade: 'cold', music: 'sad', cast: C('dad:0.5:sad:tie'), cam: 'med:dad' });
B("He drives to the library parking lot, and he sits there until five.", { bg: 'lot', grade: 'cold', music: 'sad', cast: C('dad:0.5:sad:car'), pop: '9:00 → 5:00' });
B("Everybody's phone is a little lit window. And behind every window, there's somebody who's scared.", { bg: 'school', grade: 'night', music: 'sad', cast: [], lanterns: 1, cam: 'slowpan' });

// ============ THE DEADLINE ============
S({ sec: 'deadline', bg: 'bed', grade: 'night', music: 'tension', day: 27, bat: 31 });
B("On day twenty-seven, at 11:52 at night, you're not even trying to look.", { cast: C('you:0.45:n:bedsit'), clock: '11:52 PM' });
B("You just think about Maya, and her screen opens in your bedroom.", { cast: C('you:0.4:x:bedsit'), scr: { k: 'boot', on: 'air' }, sfx: 'pop' });
B("She's on a website. Halverson Art Institute. Summer Scholarship. Portfolio deadline: Friday, 11:59 PM.", { cast: [], scr: { k: 'site', on: 'air', pct: 90 }, cam: 'screen' });
B("Her application is ninety percent done. Twelve fox drawings. One empty box that says \"Submit.\"", { cast: [], scr: { k: 'site', on: 'air', pct: 90, hl: 'submit' }, cam: 'screen' });
B("Then she texts her mom.", { cast: [], scr: { k: 'chat', on: 'air', to: 'Mom', msgs: [] }, cam: 'screen' });
B("She types: \"I'm not gonna send it.\" Her mom: \"Mija, why?\"", { cast: [], scr: { k: 'chat', on: 'air', to: 'Mom', msgs: ["i'm not gonna send it", '<mija why??'] }, cam: 'screen', sfx: 'type' });
B("Maya: \"Because they'll look at it and see I'm average.\"", { cast: [], scr: { k: 'chat', on: 'air', to: 'Mom', msgs: ["i'm not gonna send it", '<mija why??', "because they'll look at it and see i'm average"] }, cam: 'screen', sfx: 'type' });
B("She drags the whole application into the trash.", { cast: [], scr: { k: 'trash', on: 'air', drag: true }, cam: 'screen', sfx: 'thud' });
B("Number three on her list. Being average.", { cast: [], scr: { k: 'notes', on: 'air', title: "Things I'm scared of", items: ['1. deep water', '2. moths', '3. being average'], hl: 2 }, cam: 'screen' });
B("You could just tell her she's amazing. But she'd ask how you know about the application. And you'd have no answer.", { cast: C('you:0.5:w:bedsit'), cam: 'close:you' });
B("And that's when you have the worst idea of your life.", { cast: C('you:0.5:s:bedsit'), cam: 'push:you', fx: 'zoomhit', sfx: 'boom' });

// ============ FOXLIGHT FAN ============
S({ sec: 'fan', bg: 'bed', grade: 'sick', music: 'tension', day: 28, bat: 30 });
B("On day twenty-eight, you make an anonymous account.", { cast: C('you:0.45:s:phone'), scr: { k: 'newacct', on: 'you', name: 'a_fan_of_foxes' } });
B("You go to foxlight, and you comment under the newest fox.", { cast: C('you:0.45:s:phone'), scr: { k: 'profile', on: 'you', name: '@foxlight', followers: 31 }, cam: 'screen' });
B("\"This is the best fox anyone has ever drawn. You should be in art school.\"", { cast: [], scr: { k: 'dm', on: 'air', msgs: ['>This is the best fox anyone has ever drawn. You should be in art school.'] }, cam: 'screen', sfx: 'type' });
B("Her screen lights up instantly. She's staring at it. She replies.", { bg: 'bed2', cast: C('maya:0.5:x:bedphone'), scr: { k: 'dm', on: 'maya', msgs: ['<This is the best fox anyone has ever drawn. You should be in art school.'] } });
B("\"who is this??\" You type: \"just a fan.\"", { cast: [], scr: { k: 'dm', on: 'air', msgs: ['>This is the best fox anyone has ever drawn. You should be in art school.', '<who is this??', '>just a fan.'] }, cam: 'screen', sfx: 'type' });
B("Over four days, you send her nineteen messages.", { day: 31, cast: C('you:0.45:s:phone'), counter: [1, 19], pop: 'MESSAGES' });
B("And every one is perfect. Because you can see exactly what she's scared of, you always know exactly what to say back.", { cast: C('you:0.5:s:phone'), cam: 'close:you' });
B("When she worries her line work is messy, you tell her messy is what makes it alive.", { cast: [], scr: { k: 'dm', on: 'air', msgs: ['<my line work is so messy', '>messy is what makes it alive'] }, cam: 'screen' });
B("When she types \"what if i'm not good enough,\" you answer before she even hits send.", { cast: [], scr: { k: 'dm', on: 'air', msgs: ['<what if i\'m not good enough', '>you are.'], draftFirst: true }, cam: 'screen' });
B("That's the mistake.", { bg: 'black', cast: [], pop: "THAT'S THE MISTAKE.", music: 'stop', sfx: 'boom' });

// ============ SHE NOTICES ============
S({ sec: 'notice', bg: 'art', grade: 'sick', music: 'tension', day: 31, bat: 22 });
B("On day thirty-one, in art class, Maya turns around.", { cast: C('maya:0.4:w:turn', 'you:0.66:n:sitdesk') });
B("Weird question. Do you have a second account?", { who: 'maya', cast: C('maya:0.4:a:talk', 'you:0.66:n:sitdesk'), cam: 'med:maya' });
B("No? Why?", { who: 'you', cast: C('maya:0.4:a:stand', 'you:0.66:g:talk'), cam: 'med:you' });
B("Because someone keeps saying stuff only I know. Stuff from my notes app. Stuff I never posted.", { who: 'maya', cast: C('maya:0.45:w:talk'), cam: 'close:maya' });
B("Above her head, she's googling: \"can someone see my phone screen.\"", { cast: C('maya:0.5:w:phone'), scr: { k: 'search', on: 'maya', q: 'can someone see my phone screen' } });
B("Then: \"how to tell if your phone is hacked.\" Then: \"is someone watching me.\"", { cast: C('maya:0.5:x:phone'), scr: { k: 'search', on: 'maya', q: 'is someone watching me', hist: ['can someone see my phone screen', 'how to tell if your phone is hacked'] }, cam: 'screen' });
B("Then she turns her phone face-down on the desk.", { cast: C('maya:0.5:sad:sitdesk'), scr: { k: 'dark', on: 'maya' }, sfx: 'click' });
B("For the first time in thirty-one days, her screen goes dark.", { cast: C('maya:0.5:sad:sitdesk'), scr: { k: 'dark', on: 'maya' }, cam: 'close:maya', music: 'sad' });
B("You thought you were helping her.", { cast: C('you:0.5:g:sitdesk'), cam: 'close:you', music: 'sad' });
B("But the girl who's scared of deep water, and moths, and being average, now has a fourth thing on her list. And it's you. She just doesn't know it yet.", { cast: [], scr: { k: 'notes', on: 'air', title: "Things I'm scared of", items: ['1. deep water', '2. moths', '3. being average', '4. ???'], hl: 3 }, cam: 'screen', music: 'sad' });

// ============ BRANDON'S SONG ============
S({ sec: 'song', bg: 'yard', grade: 'neutral', music: 'light', day: 32, bat: 20 });
B("On day thirty-two, Brandon plays \"Lighthouse Song\" in the courtyard.", { cast: C('brandon:0.5:s:guitar'), crowd: 1, sfx: 'guitar' });
B("He gets about forty percent of the chords right.", { cast: C('brandon:0.5:s:guitar'), crowd: 1, crowdExpr: 'cringe', pop: '40%', sfx: 'guitarbad' });
B("Then he asks Maya to Winter Formal in front of sixty people.", { cast: C('brandon:0.38:h:kneel', 'maya:0.62:x:stand'), crowd: 1 });
B("Can I... think about it?", { who: 'maya', cast: C('brandon:0.38:h:kneel', 'maya:0.62:w:talk'), cam: 'close:maya' });
B("The crowd goes \"ooooh.\" Brandon does not know what to do with his face.", { cast: C('brandon:0.5:x:kneel'), crowd: 1, crowdExpr: 'ooh', cam: 'close:brandon', sfx: 'ooh' });
B("You don't need to see her screen to know what she's thinking. That's the first thing you've known about her all month that you figured out on your own.", { cast: C('you:0.5:h:stand'), cam: 'close:you' });

// ============ THEO ============
S({ sec: 'theo', bg: 'bus', grade: 'cold', music: 'sad', day: 33, bat: 15, fx: 'rain' });
B("On day thirty-three, at the bus stop, Theo goes quiet. Theo is never quiet.", { cast: C('theo:0.4:sad:hood', 'you:0.64:n:stand'), scr: { k: 'battery', on: 'theo', batt: 2 } });
B("So, um. My dad's in the hospital. Like. For a while.", { who: 'theo', cast: C('theo:0.45:sad:talkhood'), cam: 'close:theo' });
B("And because you're tired, and because you've known for eleven days, it just comes out.", { cast: C('you:0.5:n:stand'), cam: 'close:you' });
B("I know. Since the twenty-second.", { who: 'you', cast: C('you:0.5:n:talk'), cam: 'close:you' });
B("How do you know the date?", { who: 'theo', cast: C('theo:0.5:x:talkhood'), cam: 'close:theo', fx: 'rainfreeze', sfx: 'boom' });
B("You don't say anything.", { cast: C('theo:0.38:x:hood', 'you:0.62:g:stand') });
B("I didn't tell anyone. My mom didn't tell anyone. How do you know the date?", { who: 'theo', cast: C('theo:0.45:a:talkhood'), cam: 'close:theo' });
B("You don't say anything again.", { cast: C('you:0.5:g:stand'), cam: 'close:you' });
B("You knew for eleven days. And you just let me do the lunch lady voice?", { who: 'theo', cast: C('theo:0.45:sad:talkhood'), cam: 'close:theo' });
B("He gets on the bus and sits in the back.", { bg: 'busin', cast: C('theo:0.75:sad:sit'), prop: 'backpack' });
B("For the first time in nine years, Theo doesn't save you a seat.", { bg: 'busin', cast: C('theo:0.75:sad:sit'), prop: 'backpack', cam: 'close:theo' });

// ============ EVERYONE AND NO ONE ============
S({ sec: 'alone', bg: 'hall', grade: 'gray', music: 'sad', day: 34, bat: 8, fx: null });
B("After that, you stop looking at faces. You only look above people's heads.", { cast: C('you:0.5:sad:walk'), screensAll: 1, cam: 'med:you' });
B("You walk down the hallway reading nine hundred screens.", { cast: C('c1:0.12:n:stand', 'c2:0.3:n:stand', 'you:0.5:sad:walk', 'c3:0.7:n:stand', 'c5:0.88:n:stand'), screensAll: 1, pop: '900 SCREENS' });
B("You know who's cheating on the chem test. Who's crying in the second floor bathroom. Who's lying to their parents about where they are on Saturday.", { cast: C('c1:0.2:n:stand', 'c3:0.5:sad:stand', 'c6:0.8:n:stand'), screensAll: 1, secretsText: ['chem test answers lol', 'cant stop crying', "tell mom i'm at jess's"] });
B("You are the most informed person in the whole school. And you have never felt more alone.", { cast: C('you:0.5:sad:stand'), cam: 'pullback', screensAll: 1 });
B("People stop calling you \"the kid who knows things.\" Now it's just \"that kid.\"", { cast: C('c1:0.2:w:point', 'you:0.5:sad:walk', 'c5:0.8:w:point'), pop: '"THAT KID"' });
B("When you walk by, they tilt their phones away from you. They don't even know why they do it.", { cast: C('c2:0.25:w:hidephone', 'you:0.5:sad:walk', 'c4:0.75:w:hidephone') });
B("Your phone dies four times a day now.", { bg: 'black', cast: [], prop: 'yourphone', propGlow: 3, bat: 4, batFlash: 1 });
B("And the spot of light in the middle of the crack has gotten bigger. It's almost the whole screen.", { bg: 'black', cast: [], prop: 'crackedphone', propGlow: 4, cam: 'pushprop' });
B("On day thirty-six, you skip school and walk to the library parking lot.", { day: 36, bg: 'lot', grade: 'cold', cast: C('you:0.3:sad:walk', 'dad:0.65:n:car') });
B("You knock on your dad's car window. He freezes. Then he does what he always does.", { bg: 'lot', grade: 'cold', cast: C('you:0.4:sad:knock', 'dad:0.65:x:car'), sfx: 'knock' });
B("Guess I'm... between jobs. Get it? Between? ...No?", { who: 'dad', bg: 'lot', grade: 'cold', cast: C('dad:0.5:h:cartalk'), cam: 'close:dad' });
B("You don't tell him how you knew. He thinks you skipped school and followed him.", { bg: 'lot', grade: 'cold', cast: C('you:0.4:g:stand', 'dad:0.65:sad:car') });
B("He grounds you for two weeks. You let him.", { bg: 'lot', grade: 'cold', cast: C('you:0.5:sad:stand'), pop: 'GROUNDED: 14 DAYS' });

// ============ FRIDAY 11:41 ============
S({ sec: 'friday', bg: 'bed', grade: 'night', music: 'tension', day: 41, bat: 6, fx: 'rainwin' });
B("Day forty-one. Friday. 11:41 PM. The scholarship closes in eighteen minutes.", { cast: C('you:0.45:w:bedsit'), clock: '11:41 PM', pop: '18 MIN' });
B("You're not even trying. But her screen opens on its own.", { cast: C('you:0.45:x:bedsit'), scr: { k: 'boot', on: 'air' }, sfx: 'pop' });
B("She's in the trash folder. The application is still there. Her cursor is hovering over \"Delete forever.\"", { cast: [], scr: { k: 'trash', on: 'air', hover: true }, cam: 'screen', clock: '11:43 PM' });
B("And she's texting Jess. \"it's fine. it was a dumb dream anyway.\"", { cast: [], scr: { k: 'chat', on: 'air', to: 'Jess', type: "it's fine. it was a dumb dream anyway" }, cam: 'screen', sfx: 'type' });
B("You have two choices.", { bg: 'black', cast: [], pop: 'TWO CHOICES' });
B("You could send the anonymous account one more perfect message. But she already knows that account is a creep.", { bg: 'choice', cast: [], choice: ['SEND ONE MORE MESSAGE', 'TELL THE TRUTH'], choiceHl: 0 });
B("Or you could do the one thing nobody with this power ever does.", { bg: 'choice', cast: [], choice: ['SEND ONE MORE MESSAGE', 'TELL THE TRUTH'], choiceHl: 1 });
B("You could tell the truth.", { cast: C('you:0.5:d:stand'), cam: 'push:you', sfx: 'boom', music: 'run' });

// ============ THE RUN ============
S({ sec: 'run', bg: 'street', grade: 'night', music: 'run', fx: 'rain', day: 41, bat: 5 });
B("Maya lives one point three miles away. You're wearing Crocs.", { cast: C('you:0.5:d:run'), pop: '1.3 MILES', shoes: 'crocs', scroll: 1 });
B("You run it in nine minutes, which is a personal record by about forty minutes.", { cast: C('you:0.5:d:run'), shoes: 'crocs', scroll: 1, clock: '11:43 PM', clockTo: '11:52 PM' });
B("At 11:52, you're standing on her lawn, soaking wet.", { bg: 'lawn', cast: C('you:0.45:d:stand'), shoes: 'crocs', clock: '11:52 PM' });
B("You call her real phone. Not the screen. The phone. She picks up on the fourth ring.", { bg: 'lawn', cast: C('you:0.45:d:phoneear'), shoes: 'crocs', sfx: 'ring' });
B("Hello?", { who: 'maya', bg: 'lawn', cast: C('you:0.45:d:phoneear'), shoes: 'crocs', window: 'maya' });
B("Don't delete the application.", { who: 'you', bg: 'lawn', cast: C('you:0.45:d:talkphone'), shoes: 'crocs', cam: 'close:you' });
B("Her curtain moves. She's at the window, looking down at you.", { bg: 'lawn', cast: C('you:0.45:n:phoneear'), shoes: 'crocs', window: 'maya', cam: 'window' });
B("How do you know about the application?", { who: 'maya', bg: 'lawn', cast: [], window: 'maya', cam: 'window' });

// ============ THE TRUTH ============
S({ sec: 'truth', bg: 'lawn', grade: 'night', music: 'truth', fx: 'rain', shoes: 'crocs', window: 'maya', day: 41, bat: 4 });
B("So you tell her. All of it.", { cast: C('you:0.45:d:phoneear'), clock: '11:53 PM' });
B("The cracked phone. The notification at 3:33. The fox on her lock screen. The forty-one dollar shirt. The tacos. Chapter nine. The moth. The nineteen messages.", { cast: [], bg: 'black', montage: ['CRACKED PHONE', '3:33 AM', 'THE FOX', '$41', 'TACOS', 'CHAPTER 9', 'MOTH', '19 MESSAGES'] });
B("It's been forty-one days. I can see your screen. I've been reading it since the first day.", { who: 'you', cast: C('you:0.45:sad:talkphone'), cam: 'close:you' });
B("She doesn't say anything for a long time. Above her head, her screen is open. She isn't typing anything.", { cast: [], cam: 'window', scr: { k: 'site', on: 'window', pct: 90 }, clock: '11:55 PM' });
B("So you never liked Paper Lanterns.", { who: 'maya', cast: [], cam: 'window' });
B("I didn't know they existed.", { who: 'you', cast: C('you:0.45:g:talkphone'), cam: 'close:you' });
B("And the moth?", { who: 'maya', cast: [], cam: 'window' });
B("I knew you were scared of moths.", { who: 'you', cast: C('you:0.45:g:talkphone'), cam: 'close:you' });
B("Was any of it actually you?", { who: 'maya', cast: [], cam: 'window' });
B("You think about that for a second.", { cast: C('you:0.45:w:phoneear'), cam: 'close:you' });
B("The part where I ran here in Crocs. That's me.", { who: 'you', cast: C('you:0.45:h:talkphone'), cam: 'feet' });
B("She looks at her phone. 11:57. Then she turns the screen around, so it's facing you. On purpose.", { cast: C('you:0.45:x:phoneear'), cam: 'wide', clock: '11:57 PM', scr: { k: 'site', on: 'window', pct: 100 } });
B("And you watch her drag the application out of the trash, and press Submit.", { cast: [], scr: { k: 'site', on: 'air', pct: 100, press: true }, cam: 'screen', sfx: 'click' });
B("11:58.", { cast: [], scr: { k: 'submitted', on: 'air' }, cam: 'screen', clock: '11:58 PM', sfx: 'ding' });
B("Then she closes the curtain.", { cast: C('you:0.45:sad:stand'), window: 'closed', cam: 'wide', music: 'stop' });

// ============ MONDAY ============
S({ sec: 'monday', bg: 'class', grade: 'gray', music: 'sad', fx: null, shoes: null, window: null, day: 44, bat: 60 });
B("On Monday, Maya moves seats.", { cast: C('maya:0.82:n:sitdesk', 'you:0.4:sad:sitdesk'), cam: 'wide' });
B("Now, when you stare straight ahead in third period, it's just the whiteboard.", { cast: [], cam: 'board' });
B("Everyone else's screens still pop up when you look at them. You have a cracked phone, and you know every secret in the building.", { cast: C('c1:0.2:n:sit', 'c2:0.45:n:sit', 'c3:0.7:n:sit'), screensAll: 1 });
B("And you'd trade every single one to have Theo save you a seat.", { cast: C('you:0.5:sad:sitdesk'), cam: 'close:you' });

// ============ THE REPAIR KIOSK ============
S({ sec: 'kiosk', bg: 'kiosk', grade: 'neutral', music: 'hope', day: 44 });
B("After school, you take the phone to the repair kiosk at the mall. Screen replacement. Eighty-nine dollars.", { cast: C('you:0.35:n:stand', 'repair:0.65:n:stand'), pop: '$89' });
B("The guy peels off the spiderweb. He holds it up.", { cast: C('repair:0.5:n:holdscreen'), prop: 'oldscreen', cam: 'med:repair' });
B("Want to keep the old screen? Some people like to keep 'em.", { who: 'repair', cast: C('repair:0.5:h:holdscreen'), prop: 'oldscreen', cam: 'med:repair' });
B("You look at the cracks. At the little spot of light in the middle that never turns off.", { bg: 'black', cast: [], prop: 'crackedphone', propGlow: 2 });
B("No.", { who: 'you', cast: C('you:0.5:d:talk'), cam: 'close:you' });
B("He drops it in the bin. The light goes out.", { bg: 'black', cast: [], prop: 'crackedphone', propGlow: -1, sfx: 'drop' });
B("You look at the girl working the pretzel stand. There's nothing above her head. No screen. Just a person.", { cast: C('cashier:0.5:h:stand'), cam: 'med:cashier' });
B("You'll never know what she's scared of. It's the best you've felt in forty-four days.", { cast: C('you:0.5:h:stand'), cam: 'close:you', grade: 'gold' });

// ============ THE HOSPITAL ============
S({ sec: 'hosp', bg: 'hosp', grade: 'warm', music: 'hope', day: 44 });
B("That night, at 7:55 PM, five minutes before visiting hours end, you walk into the hospital.", { cast: C('you:0.4:d:walk'), clock: '7:55 PM' });
B("You're holding the biggest portable charger the mall had. Twenty thousand milliamp hours.", { cast: C('you:0.5:h:charger'), pop: '20,000 mAh', cam: 'med:you' });
B("So you're never on two percent again.", { who: 'you', cast: C('theo:0.35:sad:sit', 'you:0.62:h:charger'), bed: 1 });
B("Theo looks at it for a long time.", { cast: C('theo:0.5:n:sit'), cam: 'close:theo', bed: 1 });
B("You still a creep?", { who: 'theo', cast: C('theo:0.5:s:sit'), cam: 'close:theo', bed: 1 });
B("Retired.", { who: 'you', cast: C('you:0.5:h:talk'), cam: 'close:you', bed: 1 });
B("Cool.", { who: 'theo', cast: C('theo:0.35:h:sit', 'you:0.62:h:stand'), bed: 1 });
B("He moves his backpack off the chair next to him.", { cast: C('theo:0.35:h:sit', 'you:0.62:h:stand'), prop: 'backpackmove', bed: 1 });
B("Do the lunch lady voice.", { who: 'theo', cast: C('theo:0.35:l:sit', 'you:0.62:h:sit'), bed: 1 });
B("You do it. It's terrible. Theo's dad laughs so hard a nurse comes in to check on him.", { cast: C('theo:0.3:l:sit', 'you:0.52:l:armsup', 'nurse:0.85:x:stand'), bed: 1, sfx: 'laugh', grade: 'gold' });

// ============ THE SLOW WAY ============
S({ sec: 'slow', bg: 'class', grade: 'gold', music: 'love', day: 65, bat: 100 });
B("Three weeks later, you find out Maya got the scholarship. You find out the normal way. She tells you.", { cast: C('maya:0.4:h:talk', 'you:0.66:x:sitdesk'), pop: 'ACCEPTED ✓' });
B("She walks up to your desk and puts her phone down in front of you. Unlocked.", { cast: C('maya:0.4:h:handphone', 'you:0.66:x:sitdesk') });
B("You're allowed to look at this one.", { who: 'maya', cast: C('maya:0.45:h:talk'), cam: 'close:maya' });
B("It's the text to Jess. The one from day one. The one where she typed \"T,\" and deleted it.", { cast: [], scr: { k: 'chat', on: 'desk', to: 'Jess', msgs: ["ok don't freak out. i think i like someone in this class."] }, cam: 'screen' });
B("She finished it. The timestamp says Friday, 11:59 PM. One minute after she pressed Submit.", { cast: [], scr: { k: 'chat', on: 'desk', to: 'Jess', msgs: ["ok don't freak out. i think i like someone in this class."], stamp: 'Fri 11:59 PM' }, cam: 'screen' });
B("\"The weird boy who sits behind me. He ran here in Crocs.\"", { cast: [], scr: { k: 'chat', on: 'desk', to: 'Jess', msgs: ["ok don't freak out. i think i like someone in this class.", 'The weird boy who sits behind me. He ran here in Crocs.'], stamp: 'Fri 11:59 PM' }, cam: 'screen', sfx: 'type' });
B("The T was never for Theo. It was for \"The.\"", { bg: 'black', cast: [], bigT: 1, sfx: 'ding' });
B("Paper Lanterns are playing in March. You're going. And you're listening to the album first. All of it.", { who: 'maya', cast: C('maya:0.4:s:talk', 'you:0.66:h:sitdesk') });
B("I already started.", { who: 'you', cast: C('you:0.5:h:talk'), cam: 'close:you' });
B("That's the first thing you've said to her in two months that's completely true.", { cast: C('maya:0.4:l:stand', 'you:0.64:h:stand'), scr: { k: 'music', on: 'you', artist: 'Paper Lanterns', songs: ['Lighthouse Song', 'Paper Moon'], plays: 1, own: true }, fx: 'hearts' });

// ============ OUTRO ============
S({ sec: 'outro', bg: 'class', grade: 'gold', music: 'love', day: null, bat: null });
B("So, would you want to see your crush's phone screen? Or would you rather find out the slow way?", { cast: C('c2:0.5:n:back'), cam: 'close:c2', outroQ: 1 });
B("Let me know in the comments. And if you want to see what happens when you can hear everyone's thoughts for twenty-four hours... that's the next video.", { bg: 'end', cast: C('you:0.3:h:wave', 'maya:0.5:h:wave', 'theo:0.7:l:wave'), end: 1 });

module.exports = beats;
