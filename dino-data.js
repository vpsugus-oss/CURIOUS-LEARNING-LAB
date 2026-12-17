/* DINOSAUR KINGDOM EXPLORER — content data. Concept and design by Suganti Veerapandian.
   Facts checked against the Natural History Museum (London), the American Museum of Natural History,
   the Smithsonian and the US National Park Service (see REFS). */
window.SE = window.SE || {};
(function(){

/* ---------- the five star dinosaurs ---------- */
SE.DINOS = {
  trex:{name:'Tyrannosaurus rex',short:'T. rex',say:'tie-RAN-oh-SORE-us REX',diet:'Meat-eater',walk:'On 2 legs',len:12,lenTxt:'About 12 metres long',period:'Late Cretaceous',when:'About 68 to 66 million years ago',where:'North America',
    facts:['Its name means tyrant lizard king.','Its biggest teeth, with their roots, were as long as a banana.','Its arms were tiny, with just two fingers on each hand.']},
  triceratops:{name:'Triceratops',say:'try-SERR-uh-tops',diet:'Plant-eater',walk:'On 4 legs',len:9,lenTxt:'About 9 metres long',period:'Late Cretaceous',when:'About 68 to 66 million years ago',where:'North America',
    facts:['Its name means three-horned face.','A big bony frill grew from the back of its head.','It had a sharp beak, like a parrot, for snipping plants.']},
  brachiosaurus:{name:'Brachiosaurus',say:'BRAK-ee-oh-SORE-us',diet:'Plant-eater',walk:'On 4 legs',len:22,lenTxt:'About 22 metres long',period:'Late Jurassic',when:'About 152 to 145 million years ago',where:'North America',
    facts:['Its name means arm lizard, because its front legs were longer than its back legs.','Its long neck let it reach leaves high in the trees.']},
  stegosaurus:{name:'Stegosaurus',say:'STEG-oh-SORE-us',diet:'Plant-eater',walk:'On 4 legs',len:9,lenTxt:'About 9 metres long',period:'Late Jurassic',when:'About 152 to 145 million years ago',where:'North America and Europe',
    facts:['Two rows of tall, pointed plates ran along its back.','Its tail had four sharp spikes for protection.','Its head was very small for its big body.']},
  velociraptor:{name:'Velociraptor',say:'veh-LOSS-ih-RAP-tor',diet:'Meat-eater',walk:'On 2 legs',len:2,lenTxt:'About 2 metres long, nose to tail',period:'Late Cretaceous',when:'About 75 to 71 million years ago',where:'Mongolia and China',
    facts:['Velociraptor was only about the size of a turkey.','It was covered in feathers, but it could not fly.','It had a big curved claw on each foot.']}
};
SE.DINO_ORDER = ['trex','triceratops','brachiosaurus','stegosaurus','velociraptor'];

/* ---------- more dinosaurs for the encyclopedia ---------- */
Object.assign(SE.DINOS,{
  spinosaurus:{name:'Spinosaurus',say:'SPINE-oh-SORE-us',diet:'Meat-eater (mostly fish)',walk:'On 2 legs',len:14,lenTxt:'About 14 metres long',period:'Late Cretaceous',when:'About 99 to 94 million years ago',where:'North Africa (Egypt and Morocco)',more:true,
    facts:['It is the longest meat-eating dinosaur we know, even longer than T. rex.','A tall sail grew along its back.','It probably spent lots of time in and around water, catching fish with its long, crocodile-like snout.','Its name means spine lizard.']},
  ankylosaurus:{name:'Ankylosaurus',say:'an-KYE-low-SORE-us',diet:'Plant-eater',walk:'On 4 legs',len:8,lenTxt:'About 8 metres long',period:'Late Cretaceous',when:'About 68 to 66 million years ago',where:'North America',more:true,
    facts:['Bony armour plates covered its back, like a living tank.','A heavy bony club on its tail could swing from side to side to scare off big meat-eaters.','It lived at the same time as T. rex and Triceratops.','Its name means fused lizard.']},
  diplodocus:{name:'Diplodocus',say:'dih-PLOD-oh-kus',diet:'Plant-eater',walk:'On 4 legs',len:26,lenTxt:'About 26 metres long',period:'Late Jurassic',when:'About 155 to 145 million years ago',where:'North America',more:true,
    facts:['It was longer than two school buses parked end to end.','Its tail was very long and thin, like a giant whip.','It had peg-like teeth at the front of its mouth for stripping leaves.']},
  parasaurolophus:{name:'Parasaurolophus',say:'PA-ra-saw-ROL-oh-fus',diet:'Plant-eater',walk:'On 2 or 4 legs',len:9,lenTxt:'About 9 metres long',period:'Late Cretaceous',when:'About 77 to 73 million years ago',where:'North America',more:true,
    facts:['A long, hollow tube-shaped crest curved back from its head.','Air could flow through the crest, so it may have made deep, trumpet-like calls.','It was a duck-billed dinosaur that ate leaves and pine needles.']},
  pachycephalosaurus:{name:'Pachycephalosaurus',say:'PAK-ee-SEF-uh-low-SORE-us',diet:'Plant-eater',walk:'On 2 legs',len:4.5,lenTxt:'About 4 to 5 metres long',period:'Late Cretaceous',when:'About 70 to 66 million years ago',where:'North America',more:true,
    facts:['Its name means thick-headed lizard.','The top of its skull was a thick, bony dome, ringed with little knobs and spikes.','Scientists think the dome may have been for showing off, or for pushing contests.']},
  iguanodon:{name:'Iguanodon',say:'ig-WAH-noh-don',diet:'Plant-eater',walk:'On 2 or 4 legs',len:10,lenTxt:'About 10 metres long',period:'Early Cretaceous',when:'About 125 million years ago',where:'Europe',more:true,
    facts:['Its teeth, found in England two hundred years ago, were some of the first dinosaur fossils ever studied.','Its name means iguana tooth, because its teeth looked like giant iguana teeth.','It had a sharp spike on each thumb.']},
  allosaurus:{name:'Allosaurus',say:'AL-oh-SORE-us',diet:'Meat-eater',walk:'On 2 legs',len:9,lenTxt:'About 9 metres long',period:'Late Jurassic',when:'About 155 to 145 million years ago',where:'North America and Europe',more:true,
    facts:['It was the top hunter of the Jurassic, long before T. rex.','Unlike T. rex, it had long arms with three big claws.','Scientists found an Allosaurus bone with a hole that matches a Stegosaurus tail spike!']},
  coelophysis:{name:'Coelophysis',say:'SEE-low-FYE-sis',diet:'Meat-eater',walk:'On 2 legs',len:3,lenTxt:'About 3 metres long',period:'Late Triassic',when:'About 215 to 200 million years ago',where:'North America',more:true,
    facts:['It was one of the very early dinosaurs.','It was light and fast, and ate small animals.','Hundreds of Coelophysis skeletons have been found together in one place in New Mexico.','A Coelophysis skull once flew into space on a Space Shuttle!']},
  maiasaura:{name:'Maiasaura',say:'MY-ah-SORE-ah',diet:'Plant-eater',walk:'On 2 or 4 legs',len:9,lenTxt:'About 9 metres long',period:'Late Cretaceous',when:'About 77 million years ago',where:'North America',more:true,
    facts:['Its name means good mother lizard.','Scientists found its nests with eggs, babies and young dinosaurs together.','Parents may have brought food to their babies in the nest.']},
  archaeopteryx:{name:'Archaeopteryx',say:'ar-kee-OP-ter-ix',diet:'Meat-eater (insects and small animals)',walk:'On 2 legs, and it could fly a little',len:0.5,lenTxt:'About 50 cm long, the size of a raven',period:'Late Jurassic',when:'About 150 million years ago',where:'Germany',more:true,
    facts:['It had feathered wings like a bird, but also teeth, claws and a long bony tail like a dinosaur.','It helps show that birds came from dinosaurs.','All of its fossils come from stone quarries in southern Germany.']}
});
SE.MORE_ORDER = ['spinosaurus','ankylosaurus','diplodocus','parasaurolophus','pachycephalosaurus','iguanodon','allosaurus','coelophysis','maiasaura','archaeopteryx'];
SE.ALL_ORDER = SE.DINO_ORDER.concat(SE.MORE_ORDER);

/* ---------- Pip's Fun Fact Book ---------- */
SE.FUNFACTS = [
 'Birds are the only dinosaurs alive today. The tiny bee hummingbird is the smallest dinosaur in the world!',
 'Dinosaur fossils have been found on every continent on Earth, even icy Antarctica.',
 'T. rex lived closer in time to you than to Stegosaurus! Stegosaurus died out tens of millions of years before T. rex was born.',
 'Scientists have named more than a thousand different kinds of dinosaurs, and they find new ones every year.',
 'The giant long-necked dinosaurs called sauropods were the biggest animals that ever walked on land.',
 'Many dinosaurs had feathers. Some were fluffy like a chick, and some had big wing feathers.',
 'Some fossil feathers still have tiny colour structures inside. Scientists used them to work out that one small dinosaur had a stripy reddish-brown and white tail!',
 'Fossil footprints can show how fast a dinosaur was walking, and whether it walked alone or in a group.',
 'Some dinosaur fossils were found sitting on top of their nests, just like a bird keeping its eggs warm.',
 'Crocodiles are cousins of the dinosaurs. Their great-great-great-grandparents lived alongside the first dinosaurs.',
 'Dinosaurs lived on Earth for about one hundred and sixty five million years. People have only been here for about three hundred thousand years.',
 'Not all dinosaurs lived at the same time. Many of them never met each other.',
 'Fossil poop has a special name: coprolite. Some coprolites even have bits of bone inside!',
 'Some dinosaurs swallowed their food without chewing, like birds do today.',
 'Baby dinosaurs hatched from eggs, and even the biggest dinosaurs started life small enough to hold in your arms.',
 'The word dinosaur was made up in the year 1842.',
 'A Coelophysis skull flew into space on a Space Shuttle in 1998.',
 'Scientists can tell how old a dinosaur was by looking at growth rings inside its bones, a bit like the rings inside a tree.'
];

SE.PERIODS = [
  {k:'tri',name:'Triassic',from:252,to:201,color:'#c9734a',
   say:'The Triassic period, from about two hundred and fifty two to two hundred and one million years ago. All the land on Earth was joined together in one giant supercontinent, called Pangaea. Much of it was hot and dry. The very first dinosaurs appeared in this time. Most were small and fast, like Coelophysis, a little meat-eater that ran on two legs.',
   short:'All the land was one giant supercontinent called Pangaea. The first dinosaurs were small and fast.'},
  {k:'jur',name:'Jurassic',from:201,to:145,color:'#4fae5a',
   say:'The Jurassic period, from about two hundred and one to one hundred and forty five million years ago. Pangaea slowly split apart. The weather became warmer and wetter, and forests of ferns and tall conifer trees spread. Giant long-necked plant-eaters, like Brachiosaurus, walked here, with Stegosaurus, and big hunters like Allosaurus.',
   short:'Pangaea began to split. Giant long-necked dinosaurs like Brachiosaurus lived in fern and conifer forests.'},
  {k:'cre',name:'Cretaceous',from:145,to:66,color:'#e5a13a',
   say:'The Cretaceous period, from about one hundred and forty five to sixty six million years ago. The continents moved towards where they are today. The first flowers bloomed! This is when Tyrannosaurus rex, Triceratops and Velociraptor lived. It ended sixty six million years ago, when a giant asteroid hit Earth.',
   short:'The first flowers bloomed. T. rex, Triceratops and Velociraptor lived at the end of this time.'}
];

SE.FOSSILS = {
  bone:{name:'Bone',say:'A fossil bone. Bones show how big a dinosaur was and how it stood.'},
  tooth:{name:'Tooth',say:'A fossil tooth. Teeth tell us what a dinosaur ate: sharp teeth for meat, flat or peg-shaped teeth for plants.'},
  footprint:{name:'Footprint',say:'A fossil footprint, also called a trackway when there are lots. Footprints show how dinosaurs walked, how fast they went, and if they moved in groups.'},
  egg:{name:'Egg',say:'A fossil egg. All dinosaurs hatched from eggs, and some eggs even have tiny baby dinosaur bones inside!'},
  poop:{name:'Fossil poop',say:'Yes, really: fossil poop! Scientists call it a coprolite. It can show what a dinosaur had for dinner.'},
  skin:{name:'Skin and feathers',say:'Sometimes the shape of skin or feathers is pressed into rock. That is how we know many dinosaurs had feathers.'}
};
SE.FOSSIL_ORDER=['bone','tooth','footprint','egg','poop','skin'];

/* ---------- MISSIONS ---------- */
SE.MISSIONS = [
{ id:'m1', title:'Meet the Dinosaurs', part:'Frame', badge:'Dino Beginner', color:'#9be15d',
  expect:['What dinosaurs were','When dinosaurs lived','What the word dinosaur means','Which ancient animals were not dinosaurs'],
  outcome:['I can say what a dinosaur was','I know dinosaurs lived millions of years ago, long before people','I know flying pterosaurs were not dinosaurs'],
  intro:'Mission one. Meet the dinosaurs. Long, long ago, before any people, giant reptiles walked the Earth. Let’s go and meet them.',
  steps:[
   {id:'what',title:'What were dinosaurs?',scene:'valley',
    say:'Dinosaurs were reptiles that lived on land a very, very long time ago. Some were as small as a chicken, and some were longer than two school buses! Unlike lizards, whose legs stick out to the sides, dinosaurs stood with their legs straight underneath their bodies.',
    compare:'A lizard walks like you doing push-ups. A dinosaur walked tall, like you standing up.',
    hint:'Drag to look around. Tap the dinosaurs.',
    q:[{q:'Where did dinosaurs live?',opts:['On land','In space','In the clouds'],a:0,why:'Dinosaurs lived on land.',topic:'whatdino'}]},
   {id:'when',title:'When did they live?',scene:'timeline',activity:'timeline',
    say:'Dinosaurs first appeared more than two hundred and thirty million years ago. The big dinosaurs died out sixty six million years ago. People only appeared about three hundred thousand years ago, right at the very end of this line. So no person has ever seen a living T. rex!',
    compare:'If all of dinosaur time were one whole day, people would arrive long after midnight, the next day.',
    q:[{q:'Did people live at the same time as T. rex?',opts:['No','Yes'],a:0,why:'No! T. rex died out about sixty six million years before the first people.',topic:'when'}]},
   {id:'name',title:'Terrible lizards',scene:'valley',focus:'brachio',
    say:'The word dinosaur was made up by a scientist almost two hundred years ago. It means terrible lizard. But dinosaurs were not really lizards, and most were not terrible at all! Most dinosaurs were gentle plant-eaters.',
    q:[{q:'What does the word dinosaur mean?',opts:['Terrible lizard','Big chicken','Long neck'],a:0,why:'Dinosaur means terrible lizard.',topic:'whatdino'}]},
   {id:'notdino',title:'Not a dinosaur!',scene:'valley',focus:'sky',
    say:'Look up! That flying reptile is a pterosaur. It lived at the same time as the dinosaurs, but it was not a dinosaur. The giant reptiles that swam in the sea were not dinosaurs either. Dinosaurs lived on land.',
    q:[{q:'Was the flying pterosaur a dinosaur?',opts:['No, it was a flying reptile','Yes'],a:0,why:'Pterosaurs were flying reptiles, close cousins of the dinosaurs, but not dinosaurs.',topic:'notdino'}]},
   {id:'sizes',title:'Big and small',scene:'sizes',a:'brachiosaurus',b:'velociraptor',
    say:'Dinosaurs came in all sizes. Brachiosaurus was about twenty two metres long, as long as two school buses. Velociraptor was only about as big as a turkey. Look at them next to a school bus and a grown-up!',
    q:[{q:'Were all dinosaurs giant?',opts:['No, some were small','Yes, all were giant'],a:0,why:'Many dinosaurs were small, some no bigger than a chicken.',topic:'size'}]}
  ]},
{ id:'m2', title:'Travel Through Time', part:'Clock dial', badge:'Time Traveller', color:'#c9734a',
  expect:['The three time periods of the dinosaurs','How the land and plants changed','Which dinosaurs lived in each period'],
  outcome:['I can name the Triassic, Jurassic and Cretaceous in order','I know the land was once one giant supercontinent','I know T. rex lived in the Cretaceous'],
  intro:'Mission two. Travel through time. Climb into the time machine. We are going back millions of years, to three amazing worlds.',
  steps:[
   {id:'machine',title:'The time machine',scene:'timeline',activity:'travel',
    say:'The age of dinosaurs is split into three time periods: the Triassic, the Jurassic and the Cretaceous. Together they are called the Mesozoic Era. Press the big button to travel back in time!'},
   ...[0,1,2].map(i=>({id:'p'+i,title:SE.PERIODS[i].name+' period',scene:'period',period:i,periodStep:true,
     q:[[{q:'In the Triassic, the land was…',opts:['One giant supercontinent','Lots of tiny islands'],a:0,why:'All the land was joined in one supercontinent called Pangaea.',topic:'periods'}],
        [{q:'Which giant dinosaur lived in the Jurassic?',opts:['Brachiosaurus','T. rex'],a:0,why:'Brachiosaurus lived in the Late Jurassic. T. rex came much later, in the Cretaceous.',topic:'periods'}],
        [{q:'What new plants grew in the Cretaceous?',opts:['Flowers','Ice cream trees'],a:0,why:'The first flowering plants appeared in the Cretaceous.',topic:'periods'}]][i]})),
   {id:'order',title:'Put time in order',scene:'timeline',activity:'periodOrder',
    say:'Time traveller test! Put the three periods in order, from the oldest to the newest.',
    act:{type:'order',q:'Tap the periods from oldest to newest!',items:['Triassic','Jurassic','Cretaceous'],topic:'periods',why:'Triassic, then Jurassic, then Cretaceous. T. rex lived at the very end!'}}
  ]},
{ id:'m3', title:'Plant-Eaters and Meat-Eaters', part:'Wheels', badge:'Diet Detective', color:'#7fc8ff',
  expect:['What herbivores, carnivores and omnivores ate','How teeth tell us what a dinosaur ate','How to sort dinosaurs by what they ate'],
  outcome:['I can tell a plant-eater from a meat-eater','I know sharp teeth were for meat and flat or peg teeth for plants','I know most dinosaurs ate plants'],
  intro:'Mission three. Plant-eaters and meat-eaters. Munch, crunch, chomp! Let’s find out what was on the dinosaur dinner menu.',
  steps:[
   {id:'diets',title:'What did they eat?',scene:'valley',focus:'herd',
    say:'Dinosaurs that ate plants are called herbivores. Dinosaurs that ate meat are called carnivores. Some ate both, and they are called omnivores. Most dinosaurs were plant-eaters, munching ferns, leaves and branches.',
    q:[{q:'A dinosaur that ate plants is called a…',opts:['Herbivore','Carnivore'],a:0,why:'Herbivores ate plants. Carnivores ate meat.',topic:'diet'}]},
   {id:'teeth',title:'Tooth clues',scene:'teeth',
    say:'Scientists look at teeth to find out what a dinosaur ate. Meat-eaters like T. rex had sharp, curved teeth with jagged edges, like a steak knife. Plant-eaters had flat or peg-shaped teeth for snipping and grinding plants. Some, like Triceratops, had hundreds of teeth packed together, like a cheese grater!',
    compare:'Look at your own teeth: the pointy ones at the side are for tearing, and the flat ones at the back are for grinding.',
    q:[{q:'Sharp, jagged teeth like a steak knife were for eating…',opts:['Meat','Leaves'],a:0,why:'Sharp, jagged teeth sliced meat. Flat and peg teeth were for plants.',topic:'teeth'}]},
   {id:'clues',title:'More body clues',scene:'valley',focus:'brachio',
    say:'Other body parts give clues too. A long neck helped Brachiosaurus reach leaves high up in the trees. A beak helped Triceratops snip tough plants. Big claws and strong jaws helped meat-eaters catch their food.',
    q:[{q:'Why did Brachiosaurus have such a long neck?',opts:['To reach high leaves','To look at the stars'],a:0,why:'Its long neck helped it reach leaves high in the trees.',topic:'diet'}]},
   {id:'sort',title:'Plant-eater or meat-eater?',scene:'sizes',activity:'sort',
    say:'Let’s sort the dinosaurs! Look at each one. Was it a plant-eater, or a meat-eater?'}
  ]},
{ id:'m4', title:'Famous Dinosaurs', part:'Lamp', badge:'Dino Expert', color:'#ffb63d',
  expect:['Meet T. rex, Triceratops, Brachiosaurus, Stegosaurus and Velociraptor','Meet ten more amazing dinosaurs in the Dino Encyclopedia','Amazing dinosaur facts','How big each one was'],
  outcome:['I can name five famous dinosaurs, and more','I can say one special thing about each','I can compare dinosaur sizes'],
  intro:'Mission four. Famous dinosaurs. Five superstars of the dinosaur world are waiting to meet you.',
  steps:[
   ...SE.DINO_ORDER.map(k=>({id:k,title:SE.DINOS[k].short||SE.DINOS[k].name,scene:'dino',dino:k,dinoStep:true})),
   {id:'more',title:'More amazing dinosaurs',scene:'dino',dino:'spinosaurus',activity:'encyclopedia',
    say:'There are many, many more dinosaurs to meet! Here is the Dino Encyclopedia. Tap a name to meet a new dinosaur. Meet at least four, then tap the big arrow.'},
   {id:'facts',title:'Pip’s fun fact book',scene:'valley',activity:'factBook',
    say:'Pip has a book full of amazing dinosaur facts. Tap Next fact to hear them!'},
   {id:'size',title:'Size lab',scene:'sizes',activity:'sizeLab',
    say:'Welcome to the size lab! Pick two dinosaurs and see them side by side with a grown-up and a school bus.'}
  ]},
{ id:'m5', title:'Dinosaur Homes and Families', part:'Levers', badge:'Habitat Hero', color:'#58e0b0',
  expect:['The different places dinosaurs lived','How dinosaurs laid eggs and built nests','Why some dinosaurs lived in herds'],
  outcome:['I can name places dinosaurs lived','I know all dinosaurs hatched from eggs','I know some dinosaurs cared for their babies'],
  intro:'Mission five. Dinosaur homes and families. Forests, rivers, plains and nests full of eggs. Let’s see how dinosaurs lived.',
  steps:[
   {id:'habitats',title:'Dinosaur homes',scene:'habitat',
    say:'Dinosaurs lived all over the world, on every continent, even Antarctica! Some lived in forests, some near rivers and swamps, some on wide open plains, and some in dry, sandy deserts. Each kind of dinosaur lived where it could find its food.',
    hint:'Tap the places and the dinosaurs.',
    q:[{q:'Did dinosaurs live in just one place?',opts:['No, all over the world','Yes, only in one forest'],a:0,why:'Dinosaur fossils are found on every continent.',topic:'habitat'}]},
   {id:'eggs',title:'Eggs and nests',scene:'habitat',focus:'nest',
    say:'Every dinosaur hatched from an egg. Many dinosaurs dug nests in the ground and laid their eggs in circles. Some, like Maiasaura, whose name means good mother lizard, looked after their babies in the nest until they were big enough to walk with the herd.',
    q:[{q:'How were baby dinosaurs born?',opts:['They hatched from eggs','They grew on trees'],a:0,why:'All dinosaurs hatched from eggs.',topic:'eggs'}]},
   {id:'herds',title:'Living in herds',scene:'habitat',focus:'herd',
    say:'Many plant-eating dinosaurs lived in big groups called herds, like elephants today. A herd could keep watch for hungry meat-eaters. Scientists have found lots of fossil footprints side by side, showing dinosaurs walking together.',
    q:[{q:'Why might dinosaurs live in a herd?',opts:['To stay safe together','Because they were cold'],a:0,why:'In a herd, many eyes can watch for danger.',topic:'herd'}]},
   {id:'match',title:'Who lives where?',scene:'habitat',activity:'habitatMatch',
    say:'Habitat test! Listen to each clue and choose the best home.'}
  ]},
{ id:'m6', title:'Fossil Detectives', part:'Seat', badge:'Fossil Finder', color:'#d6a66a',
  expect:['How fossils form','The different kinds of fossils','How scientists dig up dinosaurs','Why the big dinosaurs died out, and which ones survived'],
  outcome:['I can explain how a fossil forms','I can name three kinds of fossils','I know an asteroid hit Earth sixty six million years ago','I know birds are living dinosaurs'],
  intro:'Mission six. Fossil detectives. Grab your brush and your hat. We are going to uncover the secrets hidden in the rocks.',
  steps:[
   {id:'form',title:'How a fossil forms',scene:'fossilform',activity:'fossilSteps',
    say:'How do we know about dinosaurs if nobody ever saw one? From fossils! Press the buttons to watch how a fossil forms, step by step.'},
   {id:'kinds',title:'Kinds of fossils',scene:'fossils',
    say:'Fossils are not only bones! Scientists also find teeth, eggs, footprints, prints of skin and feathers, and even fossil poop! Tap each fossil to find out what it tells us.',
    q:[{q:'Which of these can be a fossil?',opts:['A dinosaur footprint','A plastic toy'],a:0,why:'Footprints pressed into mud can turn to stone and become fossils.',topic:'fossils'}]},
   {id:'dig',title:'Dig it up!',scene:'dig',activity:'dig',
    say:'Scientists who study fossils are called palaeontologists. They dig very carefully with small tools and soft brushes. Your turn! Tap the sandy mounds to brush the dirt away and uncover the dinosaur bones.'},
   {id:'build',title:'Build the skeleton',scene:'skeleton',activity:'buildSkeleton',
    say:'Back at the museum, scientists fit the bones together like a giant puzzle. Let’s build a T. rex skeleton, from its head to its tail!'},
   {id:'extinct',title:'Where did they go?',scene:'extinction',activity:'impact',
    say:'Sixty six million years ago, a giant rock from space, called an asteroid, about ten kilometres wide, crashed into Earth near what is now Mexico. Dust and smoke filled the sky and blocked the sunlight. Plants died, and then the animals that ate them. All the big dinosaurs died out. Press the button to see what happened.',
    q:[{q:'What hit Earth sixty six million years ago?',opts:['A giant asteroid','A big wave','The Moon'],a:0,why:'A giant asteroid hit Earth, and the big dinosaurs died out.',topic:'extinction'}]},
   {id:'birds',title:'Dinosaurs are still here!',scene:'birds',
    say:'Here is a surprise: not all dinosaurs died out! Birds are living dinosaurs. They come from small, feathered dinosaurs, a lot like Velociraptor. Look: feathers, two legs, three-toed feet and eggs in nests. So the next time you see a pigeon or a chicken, say hello to a dinosaur!',
    q:[{q:'Which animals alive today are dinosaurs?',opts:['Birds','Cats','Fish'],a:0,why:'Birds are living dinosaurs.',topic:'birds'}]}
  ]},
{ id:'m7', title:'Become a Junior Palaeontologist', part:'Golden gears', badge:'Junior Palaeontologist', color:'#ffd84a', challenge:true,
  expect:['Show what you have learned','Five levels, from Dino Beginner to Fossil Finder'],
  outcome:['I passed the Dinosaur Kingdom Challenge','I can explain dinosaur ideas like a little scientist'],
  intro:'The final mission. The Dinosaur Kingdom Challenge. Five levels. Show what you have discovered, explorer.',
  steps:[]}
];

/* ---------- FINAL CHALLENGE (5 levels) ---------- */
SE.LEVELS = [
 {name:'Dino Beginner',qs:[
  {q:'What were dinosaurs?',opts:['Reptiles that lived on land long ago','Fish in the sea','Robots'],a:0,why:'Dinosaurs were reptiles that lived on land long ago.',topic:'whatdino'},
  {q:'Did people and dinosaurs like T. rex live at the same time?',opts:['No','Yes'],a:0,why:'People came about sixty six million years later.',topic:'when'},
  {q:'Was a flying pterosaur a dinosaur?',opts:['No','Yes'],a:0,why:'Pterosaurs were flying reptiles, not dinosaurs.',topic:'notdino'},
  {q:'What does dinosaur mean?',opts:['Terrible lizard','Fast runner'],a:0,why:'Dinosaur means terrible lizard.',topic:'whatdino'}]},
 {name:'Time Traveller',qs:[
  {type:'order',q:'Tap the periods from oldest to newest!',items:['Triassic','Jurassic','Cretaceous'],topic:'periods',why:'Triassic, Jurassic, Cretaceous.'},
  {q:'In which period did T. rex live?',opts:['Cretaceous','Triassic'],a:0,why:'T. rex lived at the end of the Cretaceous.',topic:'periods'},
  {q:'What was Pangaea?',opts:['One giant supercontinent','A kind of dinosaur'],a:0,why:'Pangaea was the supercontinent of the Triassic.',topic:'periods'},
  {q:'When did the big dinosaurs die out?',opts:['66 million years ago','Last year'],a:0,why:'Sixty six million years ago.',topic:'when'}]},
 {name:'Diet Detective',qs:[
  {q:'A meat-eating dinosaur is a…',opts:['Carnivore','Herbivore'],a:0,why:'Carnivores ate meat.',topic:'diet'},
  {q:'Which teeth were for eating meat?',opts:['Sharp and jagged','Flat and blunt'],a:0,why:'Sharp, jagged teeth sliced meat.',topic:'teeth'},
  {q:'Was Triceratops a plant-eater or a meat-eater?',opts:['Plant-eater','Meat-eater'],a:0,why:'Triceratops snipped plants with its beak.',topic:'diet'},
  {q:'Did most dinosaurs eat plants or meat?',opts:['Plants','Meat'],a:0,why:'Most dinosaurs were plant-eaters.',topic:'diet'}]},
 {name:'Dino Expert',qs:[
  {q:'Which dinosaur had three horns and a frill?',opts:['Triceratops','Stegosaurus','Velociraptor'],a:0,why:'Triceratops means three-horned face.',topic:'triceratops'},
  {q:'Which dinosaur had plates on its back and spikes on its tail?',opts:['Stegosaurus','T. rex','Brachiosaurus'],a:0,why:'Stegosaurus had plates and tail spikes.',topic:'stegosaurus'},
  {q:'Velociraptor was about the size of a…',opts:['Turkey','Bus','House'],a:0,why:'Velociraptor was about turkey-sized and covered in feathers.',topic:'velociraptor'},
  {q:'Which dinosaur had tiny arms with two fingers?',opts:['T. rex','Brachiosaurus'],a:0,why:'T. rex had tiny two-fingered arms.',topic:'trex'},
  {q:'Which dinosaur had a tail club and body armour?',opts:['Ankylosaurus','Spinosaurus','Diplodocus'],a:0,why:'Ankylosaurus was armoured like a tank, with a club on its tail.',topic:'more'},
  {q:'Which dinosaur had a big sail on its back?',opts:['Spinosaurus','Iguanodon'],a:0,why:'Spinosaurus had a tall sail along its back.',topic:'more'},
  {type:'tap3d',q:'Find the dinosaur with the longest neck and tap it!',target:'brachio',topic:'brachiosaurus',why:'Brachiosaurus had a very long neck to reach high leaves.'}]},
 {name:'Fossil Finder',qs:[
  {q:'Which of these is a fossil?',opts:['A footprint turned to stone','A new toy dinosaur'],a:0,why:'Footprints can become fossils.',topic:'fossils'},
  {q:'What do we call scientists who study fossils?',opts:['Palaeontologists','Astronauts'],a:0,why:'Palaeontologists study fossils.',topic:'fossils'},
  {q:'What hit Earth sixty six million years ago?',opts:['An asteroid','A comet of ice cream'],a:0,why:'A giant asteroid hit Earth.',topic:'extinction'},
  {q:'Which animals are living dinosaurs?',opts:['Birds','Frogs'],a:0,why:'Birds are living dinosaurs.',topic:'birds'},
  {q:'How did all baby dinosaurs start life?',opts:['Hatching from eggs','As tadpoles'],a:0,why:'All dinosaurs hatched from eggs.',topic:'eggs'}]}
];

SE.TOPICS = {whatdino:'What dinosaurs were',when:'When dinosaurs lived',notdino:'Pterosaurs and sea reptiles',size:'Dinosaur sizes',periods:'Triassic, Jurassic and Cretaceous',diet:'Herbivores and carnivores',teeth:'Teeth clues',
 trex:'T. rex',triceratops:'Triceratops',brachiosaurus:'Brachiosaurus',stegosaurus:'Stegosaurus',velociraptor:'Velociraptor',more:'More dinosaurs',habitat:'Dinosaur habitats',eggs:'Eggs and nests',herd:'Herds',
 fossils:'Fossils',extinction:'Why the big dinosaurs died out',birds:'Birds are dinosaurs'};
SE.REVISE = {whatdino:0,when:0,notdino:0,size:0,periods:1,diet:2,teeth:2,trex:3,triceratops:3,brachiosaurus:3,stegosaurus:3,velociraptor:3,more:3,habitat:4,eggs:4,herd:4,fossils:5,extinction:5,birds:5};

SE.DQ = {
  trex:[{q:'Was T. rex a plant-eater or a meat-eater?',opts:['Meat-eater','Plant-eater'],a:0,why:'T. rex had huge, sharp teeth for eating meat.'},
        {q:'What were T. rex’s arms like?',opts:['Tiny, with two fingers','Long, like a monkey’s'],a:0,why:'T. rex had tiny arms with just two fingers each.'}],
  triceratops:[{q:'How many horns did Triceratops have?',opts:['Three','One','Ten'],a:0,why:'Triceratops means three-horned face.'},
        {q:'What grew from the back of its head?',opts:['A big bony frill','Wings'],a:0,why:'A big bony frill grew from the back of its head.'}],
  brachiosaurus:[{q:'Which legs were longer on Brachiosaurus?',opts:['The front legs','The back legs'],a:0,why:'Its front legs were longer, so its back sloped down to the tail.'},
        {q:'What did Brachiosaurus eat?',opts:['Leaves from tall trees','Fish'],a:0,why:'It used its long neck to reach leaves high up.'}],
  stegosaurus:[{q:'What did Stegosaurus have on its tail?',opts:['Four sharp spikes','A flower'],a:0,why:'Its tail spikes helped protect it.'},
        {q:'What ran along its back?',opts:['Two rows of plates','Feathers'],a:0,why:'Two rows of tall plates ran along its back.'}],
  velociraptor:[{q:'Could Velociraptor fly?',opts:['No','Yes'],a:0,why:'It had feathers, but it could not fly.'},
        {q:'What covered Velociraptor’s body?',opts:['Feathers','Fur'],a:0,why:'Scientists have found quill knobs on its arm bone, where feathers attached.'}]
};
SE.DSAY = {
  trex:'This is Tyrannosaurus rex, the tyrant lizard king! It was one of the biggest meat-eating dinosaurs that ever lived, about twelve metres long. It had a giant head, strong jaws, and about fifty sharp teeth. Its biggest teeth, with their roots, were as long as a banana. But look at its arms: tiny, with just two fingers! T. rex walked on two powerful legs and lived at the very end of the Cretaceous.',
  triceratops:'This is Triceratops. Its name means three-horned face. Can you count the horns? Two long ones over its eyes, and a short one on its nose. A big bony frill grew from the back of its head. Triceratops was a plant-eater. It snipped tough plants with a sharp beak, like a parrot, and lived at the same time as T. rex.',
  brachiosaurus:'This is Brachiosaurus, a giant, gentle plant-eater from the Jurassic. It was about twenty two metres long, and it could stretch its long neck to reach leaves as high as a four-storey building. Its name means arm lizard, because its front legs were longer than its back legs.',
  stegosaurus:'This is Stegosaurus. Look at the two rows of tall, pointed plates on its back! And on its tail, four sharp spikes to swing at hungry meat-eaters. Stegosaurus was a plant-eater, about nine metres long, with a surprisingly small head. It lived in the Jurassic.',
  velociraptor:'This is Velociraptor. In films it is huge, but the real Velociraptor was only about the size of a turkey! It was a fast, clever little hunter, covered in feathers, with a big curved claw on each foot. It had feathers, but it could not fly.'
};
SE.HABITATS = [
 {q:'A dinosaur needs leaves from very tall trees. Which home is best?',opts:['A forest','A sandy desert'],a:0,why:'Tall trees grow in forests.',topic:'habitat'},
 {q:'A herd needs lots of water to drink. Where should they go?',opts:['By the river','On top of a volcano'],a:0,why:'Rivers and lakes give water to drink.',topic:'habitat'},
 {q:'A mother dinosaur wants a safe nest. What should she do?',opts:['Dig a nest and guard her eggs','Leave the eggs in the river'],a:0,why:'Many dinosaurs dug nests and some guarded their eggs.',topic:'eggs'}
];

SE.HOME_ACTIVITIES = [
 'Make salt-dough "fossils": press a toy dinosaur’s foot or a leaf into the dough, bake it, and talk about how footprints turn into rock.',
 'Bury small toys in a tray of sand and dig them out with a paintbrush, like a palaeontologist.',
 'Measure 12 big steps in a park: that is about how long T. rex was!',
 'Sort toy animals into plant-eaters and meat-eaters, and look at their teeth.',
 'Watch birds in a garden or park and spot their dinosaur features: feathers, two legs, three-toed feet.',
 'Make a paper chain timeline: one colour for the Triassic, one for the Jurassic and one for the Cretaceous.'
];

SE.REFS = [
 ['Natural History Museum — When did dinosaurs live?','https://www.nhm.ac.uk/discover/when-did-dinosaurs-live.html'],
 ['Natural History Museum — Dino Directory (Stegosaurus, Brachiosaurus and more)','https://www.nhm.ac.uk/discover/dino-directory.html'],
 ['Natural History Museum — Velociraptor facts','https://www.nhm.ac.uk/discover/velociraptor-facts.html'],
 ['American Museum of Natural History — Dinosaur facts','https://www.amnh.org/dinosaurs/dinosaur-facts'],
 ['American Museum of Natural History — 150 million years of dinosaur evolution','https://www.amnh.org/explore/videos/dinosaurs-and-fossils/150-million-years-of-dinosaur-evolution'],
 ['Smithsonian National Museum of Natural History — Deep Time and Tyrannosaurus rex','https://naturalhistory.si.edu/'],
 ['US National Park Service — Fossils and paleontology','https://www.nps.gov/subjects/fossils/index.htm']
];
})();
