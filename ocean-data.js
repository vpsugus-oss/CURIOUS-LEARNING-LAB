/* OCEAN EXPLORER — content data. Concept and design by Suganti Veerapandian.
   Facts checked against NOAA Ocean Service, NOAA Ocean Explorer, NOAA Fisheries, NOAA JetStream,
   Woods Hole Oceanographic Institution and Smithsonian Ocean (see REFS). */
window.SE = window.SE || {};
(function(){

/* ---------- the five oceans (largest to smallest) ---------- */
SE.OCEANS = {
  pacific:{name:'Pacific Ocean',short:'Pacific',rank:1,lat:2,lon:-150,color:'#3fa9ff',
    say:'The Pacific Ocean is the biggest and deepest ocean of all. It covers about one third of the whole Earth! It is so big that all the land on Earth could fit inside it.'},
  atlantic:{name:'Atlantic Ocean',short:'Atlantic',rank:2,lat:12,lon:-35,color:'#19d3c5',
    say:'The Atlantic Ocean is the second biggest ocean. It lies between the Americas on one side, and Europe and Africa on the other.'},
  indian:{name:'Indian Ocean',short:'Indian',rank:3,lat:-18,lon:78,color:'#ffb63d',
    say:'The Indian Ocean is the third biggest ocean, and the warmest. It lies between Africa, Asia and Australia.'},
  southern:{name:'Southern Ocean',short:'Southern',rank:4,lat:-63,lon:20,color:'#b9d7ff',
    say:'The Southern Ocean flows all the way around Antarctica, at the bottom of the world. It is very, very cold. Penguins swim here!'},
  arctic:{name:'Arctic Ocean',short:'Arctic',rank:5,lat:84,lon:10,color:'#e6f6ff',
    say:'The Arctic Ocean is the smallest and shallowest ocean. It is at the top of the world, around the North Pole, and much of it is covered with ice. Polar bears hunt on the ice.'}
};
SE.OCEAN_ORDER = ['pacific','atlantic','indian','southern','arctic'];

/* ---------- ocean zones (NOAA / WHOI depths) ---------- */
SE.ZONES = [
 {k:'sun',name:'Sunlight zone',depth:'0 to 200 metres',d:[0,200],color:'#2fb8e6',light:'Bright sunlight',temp:'Warmest water',
  animals:['Dolphins','Sea turtles','Most fish','Seaweed and plankton'],
  say:'The sunlight zone is the top layer, from the surface down to two hundred metres. Sunlight shines in, so it is bright and warm. Tiny plants called phytoplankton and seaweed grow here, and most of the ocean animals we know live here: dolphins, sea turtles, sharks and lots of fish.'},
 {k:'twi',name:'Twilight zone',depth:'200 to 1,000 metres',d:[200,1000],color:'#1d5fb0',light:'Very dim, blue light',temp:'Cool',
  animals:['Lanternfish','Squid','Jellyfish'],
  say:'The twilight zone is next, from two hundred to one thousand metres deep. Only a little dim blue light reaches here, so no plants can grow. Many animals have very big eyes to see in the dim light. Lanternfish have tiny lights on their bodies. At night, lots of twilight animals swim up to the surface to eat, then swim back down before morning.'},
 {k:'mid',name:'Midnight zone',depth:'1,000 to 4,000 metres',d:[1000,4000],color:'#0d2b66',light:'Completely dark',temp:'Cold, about 4°C',
  animals:['Anglerfish','Giant squid','Sperm whales visit'],
  say:'The midnight zone goes from one thousand to four thousand metres deep. No sunlight reaches here at all. It is pitch black and cold, about four degrees Celsius. The only light comes from animals that make their own glow, like the anglerfish. Sperm whales dive all the way down here to hunt for squid!'},
 {k:'aby',name:'Abyssal zone',depth:'4,000 to 6,000 metres',d:[4000,6000],color:'#081a42',light:'Completely dark',temp:'Near freezing',
  animals:['Sea cucumbers','Tripod fish','Sea spiders'],
  say:'The abyssal zone, or the abyss, goes from four thousand to six thousand metres deep. It is dark, near freezing, and most of it is the flat, muddy sea floor. Strange animals live here, like sea cucumbers and tripod fish that stand on long fins.'},
 {k:'had',name:'Hadal zone',depth:'deeper than 6,000 metres',d:[6000,11000],color:'#040d26',light:'Completely dark',temp:'Very cold',
  animals:['Snailfish','Amphipods','Sea cucumbers'],
  say:'The hadal zone is the deepest part of the ocean. It is only found in long, narrow valleys called trenches. The deepest place of all is in the Mariana Trench in the Pacific Ocean, about eleven thousand metres deep. That is deeper than Mount Everest is tall!'}
];

/* ---------- marine animals ---------- */
SE.ANIMALS = {
  clownfish:{name:'Clownfish',say:'KLOWN-fish',group:'Fish',breathe:'Gills',len:0.11,lenTxt:'About 11 cm long',eats:'Tiny animals and algae',home:'Coral reefs',
    facts:['Clownfish live safely among the stinging arms of sea anemones.','A slimy coat stops the anemone from stinging them.']},
  shark:{name:'Great white shark',short:'Shark',say:'GRATE WHITE SHARK',group:'Fish',breathe:'Gills',len:6,lenTxt:'Up to about 6 metres long',eats:'Fish, seals and sea lions',home:'Cool coastal seas',
    facts:['Sharks are fish. They breathe with gills.','A shark’s skeleton is made of cartilage, the bendy stuff in your ears.','Sharks grow new teeth all their lives.']},
  whale:{name:'Blue whale',short:'Whale',say:'BLOO WAYL',group:'Mammal',breathe:'Lungs (a blowhole)',len:30,lenTxt:'Up to about 30 metres long',eats:'Tiny shrimp-like krill',home:'Every ocean except the Arctic',
    facts:['The blue whale is the biggest animal that has ever lived, bigger than any dinosaur.','Whales are mammals. They breathe air and feed their babies milk.']},
  dolphin:{name:'Bottlenose dolphin',short:'Dolphin',say:'DOL-fin',group:'Mammal',breathe:'Lungs (a blowhole)',len:3,lenTxt:'About 2 to 4 metres long',eats:'Fish and squid',home:'Warm and mild seas',
    facts:['Dolphins are mammals. They come up to breathe through a blowhole.','Dolphins talk with clicks and whistles.']},
  turtle:{name:'Green sea turtle',short:'Sea turtle',say:'SEE TUR-tul',group:'Reptile',breathe:'Lungs',len:1.1,lenTxt:'Shell about 1 metre long',eats:'Seagrass and algae',home:'Warm seas and beaches',
    facts:['Sea turtles are reptiles. They breathe air.','Mother turtles crawl onto beaches to lay their eggs in the sand.']},
  octopus:{name:'Octopus',say:'OK-tuh-pus',group:'Mollusc',breathe:'Gills',len:1,lenTxt:'About 1 metre from arm tip to arm tip',eats:'Crabs, clams and shrimp',home:'Rocky sea floors and reefs',
    facts:['An octopus has eight arms, three hearts and blue blood.','It can change colour in a blink to hide.']},
  jellyfish:{name:'Moon jellyfish',short:'Jellyfish',say:'JEL-ee-fish',group:'Jellyfish (not a fish!)',breathe:'Through its skin',len:0.3,lenTxt:'About 30 cm wide',eats:'Plankton',home:'Seas all over the world',
    facts:['A jellyfish has no brain, no heart and no bones.','Jellyfish are mostly water.']}
};
SE.ANIMAL_ORDER = ['clownfish','shark','whale','dolphin','turtle','octopus','jellyfish'];

/* ---------- MISSIONS ---------- */
SE.MISSIONS = [
{ id:'m1', title:'Discover the Ocean', part:'Hull', badge:'Ocean Beginner', color:'#19d3c5',
  expect:['What an ocean is','The five oceans of the world','Why the sea is salty and blue','How waves, tides and currents move the water'],
  outcome:['I can say what an ocean is','I can name the five oceans','I know wind makes waves','I know the Moon’s pull makes tides'],
  intro:'Mission one. Discover the Ocean. From space, our planet looks blue, because most of it is covered with water. Let’s find out what is out there.',
  steps:[
   {id:'what',title:'What is an ocean?',scene:'globe',globe:'plain',
    say:'An ocean is a huge area of salty water. The ocean covers about seven out of every ten parts of Earth’s surface. That is why Earth is called the Blue Planet! The ocean is home to millions of plants and animals.',
    compare:'If Earth were a ball with ten patches, seven of the patches would be ocean.',
    hint:'Drag to spin Earth. Pinch or scroll to zoom.',
    q:[{q:'What covers most of Earth?',opts:['The ocean','Deserts','Forests'],a:0,why:'The ocean covers about seven out of every ten parts of Earth.',topic:'ocean'}]},
   {id:'five',title:'The five oceans',scene:'globe',globe:'oceans',activity:'fiveOceans',
    say:'All the ocean water on Earth is joined together, like one giant ocean. But we give its big parts five names: the Pacific, the Atlantic, the Indian, the Southern and the Arctic Ocean. Tap each name on the globe to hear about it.',
    act:{type:'order',q:'Tap the oceans from biggest to smallest!',items:['Pacific','Atlantic','Indian','Southern','Arctic'],topic:'fiveoceans',
      why:'Pacific is the biggest, then Atlantic, Indian, Southern, and the Arctic is the smallest.'}},
   {id:'salty',title:'Why is the sea salty?',scene:'surface',
    say:'Taste the sea and it is salty! Rain and rivers wash tiny bits of salt out of rocks on land, and carry them to the sea. When the Sun warms the sea, water floats up into the air, but the salt stays behind. Almost all the water on Earth is salty ocean water.',
    compare:'Like when a puddle of salty water dries in the sun and leaves white salt behind.',
    q:[{q:'Is it safe to drink sea water?',opts:['No, it is too salty','Yes, it is great'],a:0,why:'Sea water is too salty for people to drink. It would make us thirstier!',topic:'salty'}]},
   {id:'blue',title:'Why does the ocean look blue?',scene:'surface',
    say:'Sunlight is made of all the colours of the rainbow. Water soaks up the red, orange and yellow light, but blue light goes deeper and bounces back to our eyes. So deep water looks blue! A glass of water looks clear, because there is only a little water in it.',
    q:[{q:'Which colour of light bounces back from deep water?',opts:['Blue','Red','Yellow'],a:0,why:'Water soaks up red and yellow light, and blue light bounces back, so the ocean looks blue.',topic:'blue'}]},
   {id:'waves',title:'Making waves',scene:'surface',activity:'waves',
    say:'Most waves are made by the wind. When wind blows across the water, it pushes the surface into bumps that roll along. Move the wind slider and watch! Gentle wind makes little ripples. Strong wind makes big waves.',
    q:[{q:'What makes most ocean waves?',opts:['The wind','Fish swimming','Boats'],a:0,why:'Wind blowing across the water makes most waves.',topic:'waves'}]},
   {id:'tides',title:'High tide and low tide',scene:'tides',activity:'tides',
    say:'At the beach, the sea slowly creeps up the sand, and then slowly goes back out again. These are tides. The Moon pulls on Earth’s oceans, making the water bulge. As Earth spins, most beaches get two high tides and two low tides every day. Press Play, or move the slider.',
    q:[{q:'What pulls on the ocean to make tides?',opts:['The Moon','The clouds','The fish'],a:0,why:'The Moon’s pull makes the ocean water rise and fall. Those are tides.',topic:'tides'}]},
   {id:'currents',title:'Rivers in the sea',scene:'globe',globe:'currents',
    say:'Ocean water is always moving. Currents are like giant rivers inside the ocean. They carry water, warmth, food and even animals all around the world. Baby sea turtles ride the currents across the ocean! Watch the arrows.',
    compare:'Like a giant moving walkway at the airport, carrying everything along.',
    q:[{q:'What are ocean currents like?',opts:['Giant rivers in the ocean','Mountains under the sea','Ice cubes'],a:0,why:'Currents are like rivers in the ocean that carry water all around the world.',topic:'currents'}]}
  ]},
{ id:'m2', title:'Dive Through the Ocean Zones', part:'Porthole', badge:'Zone Diver', color:'#3f8cff',
  expect:['The ocean has five layers called zones','How light, cold and pressure change as you go deeper','Which animals live in each zone'],
  outcome:['I can name the five ocean zones in order','I know the deep ocean is dark and cold','I know the water presses harder the deeper you go'],
  intro:'Mission two. Dive through the ocean zones. Climb into the submarine. We are going down, down, down, to the deepest place on Earth.',
  steps:[
   {id:'dive',title:'Ready to dive!',scene:'zones',activity:'dive',
    say:'The ocean is not the same all the way down. Scientists split it into five layers called zones. Each zone is darker and colder than the one above. Press the big button to start the dive!'},
   ...[0,1,2,3,4].map(i=>({id:'z'+i,title:'Zone '+(i+1)+': '+SE.ZONES[i].name,scene:'zones',zone:i,zoneStep:true,
     q:[[{q:'Where do seaweed and phytoplankton grow?',opts:['Sunlight zone','Midnight zone'],a:0,why:'Plants need sunlight, so they grow in the sunlight zone at the top.',topic:'zones'}],
        [{q:'Why do many twilight zone animals have big eyes?',opts:['To see in the dim light','To look pretty'],a:0,why:'Big eyes help them see in the very dim light.',topic:'zones'}],
        [{q:'Where does light come from in the midnight zone?',opts:['Animals that glow','The Sun','Lamps'],a:0,why:'No sunlight reaches the midnight zone. The only light comes from glowing animals.',topic:'zones'}],
        [{q:'What is the abyss like?',opts:['Dark and near freezing','Sunny and warm'],a:0,why:'The abyss is dark and near freezing.',topic:'zones'}],
        [{q:'Where is the deepest place in the ocean?',opts:['The Mariana Trench','A coral reef','The beach'],a:0,why:'The Mariana Trench in the Pacific Ocean is about eleven thousand metres deep.',topic:'trench'}]][i]})),
   {id:'squeeze',title:'Darker, colder, squeezier',scene:'zones',activity:'pressure',
    say:'As we dive deeper, three things change. It gets darker, because sunlight cannot reach far. It gets colder. And the water presses harder and harder on everything. That push is called pressure. Deep-sea submarines have very thick, strong walls so the pressure cannot squash them.',
    compare:'Like a big pile of pillows: the one at the bottom gets squashed the most.',
    q:[{q:'The deeper you go, the water presses…',opts:['Harder','Softer'],a:0,why:'The deeper you go, the more water is above you, so the pressure gets stronger.',topic:'pressure'}]},
   {id:'build',title:'Stack the zones',scene:'zones',activity:'buildZones',
    say:'Now let’s stack the ocean zones! Tap them from the top, near the surface, down to the very deepest.'}
  ]},
{ id:'m3', title:'Coral Reefs and Underwater Plants', part:'Searchlights', badge:'Reef Ranger', color:'#ff7a8a',
  expect:['What a coral reef is','Coral is an animal','How animals on a reef help each other','Underwater plants, and why we need them'],
  outcome:['I know coral is an animal','I can name animals that live on a reef','I know seaweed and plankton need sunlight','I know the ocean makes much of the oxygen we breathe'],
  intro:'Mission three. Coral reefs and underwater plants. Welcome to the busiest, most colourful neighbourhood in the sea.',
  steps:[
   {id:'reef',title:'Welcome to the reef',scene:'reef',
    say:'This is a coral reef. Reefs grow in warm, clear, sunny water. They are full of colour and full of life. Even though reefs cover only a tiny part of the sea floor, about one in every four kinds of ocean animals lives on or near a reef! That is why reefs are called the rainforests of the sea.',
    hint:'Tap the animals to meet them.',
    q:[{q:'Coral reefs grow best in water that is…',opts:['Warm, clear and sunny','Dark and freezing'],a:0,why:'Reefs need warm, clear, sunny water.',topic:'reef'}]},
   {id:'coral',title:'Coral is an animal!',scene:'reef',focus:'coral',
    say:'Coral looks like rock, or a plant. But surprise! Coral is made of tiny animals called polyps. Each polyp builds a little stony cup to live in. Thousands of polyps together make a coral, and many corals together make a reef. Tiny algae live inside the polyps and make food from sunlight to share with them.',
    compare:'Like a city built by millions of tiny builders, each one making its own little house.',
    q:[{q:'What is coral made of?',opts:['Tiny animals called polyps','Plastic','Sand castles'],a:0,why:'Coral is made of tiny animals called polyps.',topic:'coral'}]},
   {id:'friends',title:'Reef friends',scene:'reef',focus:'anemone',
    say:'Look at the clownfish and the sea anemone. The anemone has stinging arms that keep hungry fish away. The clownfish has a slimy coat, so the anemone does not sting it. The anemone keeps the clownfish safe, and the clownfish keeps the anemone clean. They help each other!',
    q:[{q:'How does the anemone help the clownfish?',opts:['It keeps it safe','It gives it a ride','It sings to it'],a:0,why:'Its stinging arms keep hungry fish away from the clownfish.',topic:'reef'}]},
   {id:'kelp',title:'Underwater forests',scene:'kelp',
    say:'This is a kelp forest. Kelp is a giant seaweed. It can grow as tall as a building, reaching up towards the sunlight. On the sandy floor, seagrass grows in meadows. Sea turtles love to munch on it! Like plants on land, seaweed and seagrass need sunlight, so they live in shallow, sunny water.',
    q:[{q:'Why does kelp grow up towards the surface?',opts:['To reach the sunlight','To touch the boats'],a:0,why:'Kelp needs sunlight to make its food, so it grows up towards the light.',topic:'plants'}]},
   {id:'plankton',title:'Tiny ocean helpers',scene:'plankton',
    say:'These glowing dots are a close-up of phytoplankton: tiny living things that drift near the surface. They are far too small to see with your eyes alone. Like plants, they use sunlight to make food, and they make oxygen. About half of the oxygen made on Earth comes from the ocean. So you can thank the ocean for some of the air you breathe!',
    compare:'There are more phytoplankton in a bucket of sea water than there are people in a big city.',
    q:[{q:'About how much of the oxygen made on Earth comes from the ocean?',opts:['About half','None at all'],a:0,why:'Scientists think about half of Earth’s oxygen comes from the ocean, mostly from tiny phytoplankton.',topic:'plants'}]},
   {id:'find',title:'Reef explorer test',scene:'reef',activity:'findReef',
    say:'Explorer test! I will name an animal. Find it on the reef and tap it.'}
  ]},
{ id:'m4', title:'Amazing Marine Animals', part:'Robot arm', badge:'Marine Biologist', color:'#ffb63d',
  expect:['How fish breathe underwater','Sharks, whales, dolphins, turtles and octopuses','Which ocean animals are fish, and which are mammals','How big ocean animals are'],
  outcome:['I know fish breathe with gills','I know whales and dolphins breathe air','I can say one special thing about each animal','I know the blue whale is the biggest animal ever'],
  intro:'Mission four. Amazing marine animals. Fins, flippers, tentacles and tails. Let’s meet the ocean’s most famous animals.',
  steps:[
   {id:'gills',title:'How fish breathe',scene:'animal',animal:'clownfish',gills:true,
    say:'People breathe air with lungs. But how do fish breathe underwater? With gills! A fish gulps water into its mouth. The water flows over its gills, which are like feathery filters on the sides of its head. The gills take the oxygen out of the water. Then the water flows back out through the gill slits. Watch the bubbles!',
    compare:'Gills work like a sieve that catches oxygen instead of pasta.',
    q:[{q:'What do fish use to breathe?',opts:['Gills','Lungs','Noses'],a:0,why:'Fish breathe with gills that take oxygen out of the water.',topic:'gills'}]},
   ...['shark','whale','dolphin','turtle','octopus','jellyfish'].map(k=>({id:k,title:SE.ANIMALS[k].short||SE.ANIMALS[k].name,scene:'animal',animal:k,animalStep:true})),
   {id:'sort',title:'Fish or mammal?',scene:'sizes',activity:'sort',
    say:'Let’s sort the animals! Fish breathe with gills. Mammals, like whales, dolphins and you, breathe air with lungs and feed their babies milk. Is each animal a fish, or a mammal?'},
   {id:'size',title:'Size lab',scene:'sizes',activity:'sizeLab',
    say:'Welcome to the size lab! Pick two animals, and see them side by side with a diver and a school bus.'}
  ]},
{ id:'m5', title:'Deep-Sea Creatures', part:'Sonar', badge:'Deep-Sea Explorer', color:'#8a7cff',
  expect:['What it is like in the deep sea','Why so many deep-sea animals glow','Anglerfish, giant squid and other deep-sea animals','Life around hot springs on the sea floor'],
  outcome:['I know the deep sea is dark and cold','I can explain that some animals make their own light','I can name some deep-sea creatures'],
  intro:'Mission five. Deep-sea creatures. Switch on the searchlights. Down here, it is always night.',
  steps:[
   {id:'dark',title:'Into the dark',scene:'deep',
    say:'We are deep in the ocean now. It is dark, cold and very quiet. The deep sea is the biggest home on Earth, and most of it has never been explored by people. Scientists use strong submarines and underwater robots with bright lights to visit.',
    q:[{q:'What is the deep sea like?',opts:['Dark and cold','Bright and hot'],a:0,why:'No sunlight reaches the deep sea, so it is dark and cold.',topic:'deep'}]},
   {id:'glow',title:'Living lights',scene:'deep',activity:'lightsOff',
    say:'Let’s switch off our lights. Look! Tiny sparkles, glowing blue and green. Many deep-sea animals can make their own light. This is called bioluminescence. They use it to find food, to find friends, and to scare away animals that want to eat them.',
    compare:'Like fireflies on a summer night, but under the sea.',
    q:[{q:'What is it called when animals make their own light?',opts:['Bioluminescence','Rainbow'],a:0,why:'Bioluminescence means living light.',topic:'glow'}]},
   {id:'angler',title:'The anglerfish',scene:'deep',focus:'angler',
    say:'This is an anglerfish. See the glowing light dangling over its head, like a fishing rod? Small fish swim towards the light, thinking it is food, and gulp! The anglerfish catches them with its huge mouth and sharp teeth.',
    q:[{q:'What does the anglerfish use its glowing light for?',opts:['To catch food','To read books'],a:0,why:'Its glowing lure tricks small fish into swimming close.',topic:'deepanimals'}]},
   {id:'squid',title:'The giant squid',scene:'deep',focus:'squid',
    say:'Here is a giant squid. It can grow as long as a school bus! Its eyes are as big as dinner plates, some of the biggest eyes of any animal. Big eyes help it see faint glows in the dark.',
    q:[{q:'Why does the giant squid have such big eyes?',opts:['To see in the dark','To scare people'],a:0,why:'Huge eyes help it see faint light in the dark deep sea.',topic:'deepanimals'}]},
   {id:'vents',title:'Hot springs on the sea floor',scene:'deep',focus:'vent',
    say:'Whoa! Hot, smoky water is gushing out of chimneys on the sea floor. These are hydrothermal vents, like hot springs under the sea. Tall tube worms and crabs live around them, with no sunlight at all. Tiny living things here make food from the chemicals in the hot water.',
    q:[{q:'Do the animals at hot vents need sunlight?',opts:['No','Yes'],a:0,why:'Vent animals live without sunlight. Their food is made from chemicals in the hot water.',topic:'vents'}]},
   {id:'sub',title:'Submarine mission',scene:'subgame',activity:'subGame',
    say:'Time to drive the submarine! Find three glowing deep-sea creatures and take their photos for the scientists.'}
  ]},
{ id:'m6', title:'Food Chains and Ocean Helpers', part:'Propeller', badge:'Ocean Guardian', color:'#58e0b0',
  expect:['How ocean food chains connect animals','How rubbish and plastic hurt ocean animals','Simple ways you can help the ocean'],
  outcome:['I can put an ocean food chain in order','I know plastic can hurt sea animals','I can name three ways to help keep the ocean clean'],
  intro:'Mission six. Food chains and ocean helpers. Every living thing in the ocean is connected, and you can help look after them.',
  steps:[
   {id:'chain',title:'Who eats what?',scene:'foodchain',activity:'foodchain',
    say:'A food chain shows who eats what. It starts with sunlight. Tiny phytoplankton use sunlight to make food. Tiny animals like krill eat the phytoplankton. Small fish eat the krill. Bigger fish, like tuna, eat the small fish. And sharks eat the bigger fish!',
    act:{type:'order',q:'Build the food chain, from the smallest to the top!',items:['Phytoplankton','Krill','Small fish','Tuna','Shark'],topic:'foodchain',
      why:'Phytoplankton, krill, small fish, tuna, shark. Each one is food for the next!'}},
   {id:'matters',title:'Every animal matters',scene:'foodchain',
    say:'What if the krill all disappeared? The small fish would go hungry. Then the tuna would go hungry, and then the sharks! Every living thing in the food chain matters, even the tiniest.',
    q:[{q:'If the krill disappeared, who would go hungry first?',opts:['The small fish','The Sun'],a:0,why:'Small fish eat krill, so they would go hungry first, then the animals that eat them.',topic:'foodchain'}]},
   {id:'trash',title:'Ocean clean-up',scene:'reef',trash:true,activity:'cleanup',
    say:'Oh no! Rubbish has got into the reef. Plastic bags, bottles and cans can hurt ocean animals. Sea turtles sometimes think floating plastic bags are jellyfish, and try to eat them. Let’s clean up! Tap every piece of rubbish, but don’t tap the animals!'},
   {id:'help',title:'How can I help?',scene:'surface',activity:'helpChoices',
    say:'You can be an ocean helper, even if you live far from the sea! Rubbish dropped on streets can be washed into rivers, and rivers flow to the sea. Let’s choose the helpful things to do.'}
  ]},
{ id:'m7', title:'Become a Junior Ocean Scientist', part:'Golden fins', badge:'Junior Ocean Scientist', color:'#ffd84a', challenge:true,
  expect:['Show what you have learned','Five levels, from Ocean Beginner to Ocean Guardian'],
  outcome:['I passed the Ocean Explorer Challenge','I can explain ocean ideas like a little scientist'],
  intro:'The final mission. The Ocean Explorer Challenge. Five levels. Show what you have discovered, explorer.',
  steps:[]}
];

/* ---------- FINAL CHALLENGE (5 levels) ---------- */
SE.LEVELS = [
 {name:'Ocean Beginner',qs:[
  {q:'What is an ocean?',opts:['A huge area of salty water','A big swimming pool','A tall mountain'],a:0,why:'An ocean is a huge area of salty water.',topic:'ocean'},
  {type:'order',q:'Tap the oceans from biggest to smallest!',items:['Pacific','Atlantic','Indian','Southern','Arctic'],topic:'fiveoceans',why:'Pacific, Atlantic, Indian, Southern, Arctic.'},
  {q:'Which is the biggest ocean?',opts:['Pacific Ocean','Arctic Ocean','Indian Ocean'],a:0,why:'The Pacific is the biggest and deepest ocean.',topic:'fiveoceans'},
  {q:'What makes most waves?',opts:['Wind','Whales'],a:0,why:'Wind blowing across the water makes most waves.',topic:'waves'},
  {q:'What makes the tides?',opts:['The Moon’s pull','Rain'],a:0,why:'The Moon pulls on the ocean and makes tides.',topic:'tides'}]},
 {name:'Zone Diver',qs:[
  {type:'order',q:'Tap the ocean zones from the top to the deepest!',items:['Sunlight','Twilight','Midnight','Abyssal','Hadal'],topic:'zones',why:'Sunlight, twilight, midnight, abyssal, hadal.'},
  {q:'In which zone do seaweed and phytoplankton grow?',opts:['Sunlight zone','Abyssal zone'],a:0,why:'Plants need sunlight, so they grow in the sunlight zone.',topic:'zones'},
  {q:'As you dive deeper, the ocean gets…',opts:['Darker and colder','Brighter and warmer'],a:0,why:'Deeper water gets darker and colder.',topic:'pressure'},
  {q:'Where is the deepest place in the ocean?',opts:['The Mariana Trench','The Arctic beach'],a:0,why:'The Mariana Trench is about eleven thousand metres deep.',topic:'trench'}]},
 {name:'Reef Ranger',qs:[
  {q:'Coral is…',opts:['An animal','A rock','A plastic toy'],a:0,why:'Coral is made of tiny animals called polyps.',topic:'coral'},
  {q:'Who lives safely in a sea anemone?',opts:['Clownfish','Shark','Whale'],a:0,why:'Clownfish live safely among the anemone’s stinging arms.',topic:'reef'},
  {q:'What do seaweed and seagrass need to grow?',opts:['Sunlight','Darkness'],a:0,why:'Like plants on land, they need sunlight.',topic:'plants'},
  {type:'tap3d',q:'Find the sea turtle on the reef and tap it!',target:'turtle',topic:'reef',why:'Sea turtles visit reefs to rest and find food.'}]},
 {name:'Marine Biologist',qs:[
  {q:'How do fish breathe?',opts:['With gills','With lungs'],a:0,why:'Fish breathe with gills.',topic:'gills'},
  {q:'Which one is a mammal that breathes air?',opts:['Dolphin','Shark','Clownfish'],a:0,why:'Dolphins are mammals. They breathe air through a blowhole.',topic:'mammals'},
  {q:'What is the biggest animal that has ever lived?',opts:['Blue whale','Great white shark','Octopus'],a:0,why:'The blue whale is the biggest animal ever.',topic:'whale'},
  {q:'How many arms does an octopus have?',opts:['Eight','Two','Ten'],a:0,why:'An octopus has eight arms.',topic:'octopus'},
  {q:'Is a jellyfish a fish?',opts:['No','Yes'],a:0,why:'A jellyfish is not a fish. It has no bones, no brain and no heart.',topic:'jellyfish'}]},
 {name:'Ocean Guardian',qs:[
  {q:'What is it called when animals make their own light?',opts:['Bioluminescence','Sunshine'],a:0,why:'Bioluminescence means living light.',topic:'glow'},
  {q:'What does the anglerfish’s glowing light do?',opts:['Catches food','Keeps it warm'],a:0,why:'Its glowing lure tricks small fish into swimming close.',topic:'deepanimals'},
  {type:'order',q:'Build the food chain, from the smallest to the top!',items:['Phytoplankton','Krill','Small fish','Tuna','Shark'],topic:'foodchain',why:'Each one is food for the next.'},
  {q:'Why are plastic bags dangerous for sea turtles?',opts:['They look like jellyfish','They are too heavy'],a:0,why:'Turtles can mistake floating bags for jellyfish and try to eat them.',topic:'plastic'},
  {q:'Which one helps the ocean?',opts:['Using a reusable bottle','Leaving rubbish on the beach'],a:0,why:'Reusable bottles mean less plastic that could reach the sea.',topic:'help'}]}
];

SE.TOPICS = {ocean:'What an ocean is',fiveoceans:'The five oceans',salty:'Why the sea is salty',blue:'Why the ocean looks blue',waves:'Waves',tides:'Tides',currents:'Ocean currents',
 zones:'Ocean zones',trench:'Ocean trenches',pressure:'Light, cold and pressure',reef:'Coral reefs',coral:'Coral',plants:'Underwater plants and plankton',
 gills:'How fish breathe',mammals:'Fish and mammals',shark:'Sharks',whale:'Whales',dolphin:'Dolphins',turtle:'Sea turtles',octopus:'Octopuses',jellyfish:'Jellyfish',size:'Animal sizes',
 deep:'The deep sea',glow:'Bioluminescence',deepanimals:'Deep-sea animals',vents:'Hydrothermal vents',foodchain:'Ocean food chains',plastic:'Ocean pollution',help:'Helping the ocean'};
SE.REVISE = {ocean:0,fiveoceans:0,salty:0,blue:0,waves:0,tides:0,currents:0,zones:1,trench:1,pressure:1,reef:2,coral:2,plants:2,gills:3,mammals:3,shark:3,whale:3,dolphin:3,turtle:3,octopus:3,jellyfish:3,size:3,deep:4,glow:4,deepanimals:4,vents:4,foodchain:5,plastic:5,help:5};

/* per-animal quizzes (asked after each animal stop) */
SE.AQ = {
  shark:[{q:'Is a shark a fish or a mammal?',opts:['A fish','A mammal'],a:0,why:'Sharks are fish. They breathe with gills.'},
         {q:'What is a shark’s skeleton made of?',opts:['Bendy cartilage','Wood','Metal'],a:0,why:'A shark’s skeleton is bendy cartilage, like the inside of your ear.'}],
  whale:[{q:'How does a blue whale breathe?',opts:['It breathes air through a blowhole','With gills'],a:0,why:'Whales are mammals. They breathe air through a blowhole on top of their heads.'},
         {q:'What does the giant blue whale eat?',opts:['Tiny krill','Big sharks','Seaweed'],a:0,why:'The biggest animal eats some of the tiniest: shrimp-like krill.'}],
  dolphin:[{q:'Dolphins are…',opts:['Mammals that breathe air','Fish with gills'],a:0,why:'Dolphins are mammals. They swim up to breathe air.'},
           {q:'How do dolphins talk to each other?',opts:['With clicks and whistles','With words','With flashing lights'],a:0,why:'Dolphins use clicks and whistles.'}],
  turtle:[{q:'Where do sea turtles lay their eggs?',opts:['In the sand on a beach','On a cloud','In a tree'],a:0,why:'Mother turtles dig nests in beach sand.'},
          {q:'Do sea turtles breathe air?',opts:['Yes','No'],a:0,why:'Sea turtles are reptiles. They come up to breathe air.'}],
  octopus:[{q:'How many arms does an octopus have?',opts:['Eight','Four','Ten'],a:0,why:'Octopus means eight feet. It has eight arms.'},
           {q:'How does an octopus hide?',opts:['It changes colour','It digs a hole in the sky'],a:0,why:'An octopus can change colour and squirt ink to hide.'}],
  jellyfish:[{q:'Does a jellyfish have a brain?',opts:['No','Yes'],a:0,why:'A jellyfish has no brain, no heart and no bones.'},
             {q:'Is a jellyfish a fish?',opts:['No','Yes'],a:0,why:'Even though it is called a jellyfish, it is not a fish at all.'}]
};

SE.ASAY = {
  shark:'This is a great white shark. Sharks are fish, so they breathe with gills. Look for the five gill slits on its side! A shark’s skeleton is not bone. It is cartilage, the bendy stuff in your ears. Sharks grow new teeth all their lives, so they never run out. There are more than five hundred kinds of sharks, and most of them are no danger to people.',
  whale:'This is a blue whale, the biggest animal that has ever lived, bigger than any dinosaur! It can grow about thirty metres long, as long as two and a half school buses. Whales are mammals, like us. They breathe air through a blowhole on top of their heads, and mother whales feed their babies milk. And guess what the giant blue whale eats? Tiny shrimp-like animals called krill.',
  dolphin:'This is a bottlenose dolphin. Dolphins are mammals. They swim up to the surface to breathe air through their blowhole. Dolphins are clever and playful, and they live in groups called pods. They talk to each other with clicks and whistles, and they use echoes of their clicks to find food. That is called echolocation.',
  turtle:'This is a green sea turtle. Sea turtles are reptiles. They have a hard shell and strong flippers for swimming, and they breathe air. Green sea turtles munch on seagrass and algae. Turtles swim very long distances, and mother turtles crawl up onto beaches to lay their eggs in the sand.',
  octopus:'This is an octopus. It has eight arms covered in suckers, three hearts and blue blood! An octopus has no bones, so it can squeeze through tiny gaps. It can change colour in a blink to hide, and squirt a cloud of ink to escape. Octopuses are very clever.',
  jellyfish:'This is a moon jellyfish. Even though it is called a jellyfish, it is not a fish at all! It has no brain, no heart and no bones, and its body is mostly water. It floats by squeezing its bell-shaped body. Its tentacles can sting, so never touch a jellyfish, even one on the beach.'
};

SE.TRASH = ['Plastic bag','Bottle','Can','Straw','Fishing net','Cup'];
SE.HELP = [
 {t:'Use a reusable water bottle',good:true,why:'Reusable bottles mean less plastic.'},
 {t:'Take your rubbish home from the beach',good:true,why:'Rubbish left on the beach can wash into the sea.'},
 {t:'Recycle bottles and cans',good:true,why:'Recycling stops them ending up in the ocean.'},
 {t:'Join a beach clean-up with a grown-up',good:true,why:'Every piece picked up helps the animals.'},
 {t:'Drop wrappers on the street',good:false,why:'Rain washes street rubbish into rivers, and rivers flow to the sea.'},
 {t:'Let balloons fly away',good:false,why:'Balloons can fall into the sea and hurt animals.'}
];

SE.HOME_ACTIVITIES = [
 'Taste test (with a grown-up): stir salt into water and let a saucer of it dry in the sun. What is left behind?',
 'Fill a clear tub with water and blow across it with a straw. Small puff, big puff: how do the waves change?',
 'Make an ocean-zones jar: layer five shades of blue paper from light to dark and draw an animal for each zone.',
 'Shine a torch through a glass of water and a big tub of water. Which one looks bluer?',
 'Go on a rubbish hunt with a grown-up at a park or beach (wear gloves). Talk about where it might have ended up.',
 'Count the plastic items you use in a day. Which could be swapped for a reusable one?'
];

SE.REFS = [
 ['NOAA Ocean Service — How much of the ocean covers Earth? / Ocean facts','https://oceanservice.noaa.gov/facts/'],
 ['NOAA JetStream — Layers of the ocean (zone depths)','https://www.noaa.gov/jetstream/ocean/layers-of-ocean'],
 ['NOAA Ocean Service — How much oxygen comes from the ocean?','https://oceanservice.noaa.gov/facts/ocean-oxygen.html'],
 ['NOAA Fisheries — Blue whale','https://www.fisheries.noaa.gov/species/blue-whale'],
 ['NOAA Ocean Service — Why is the ocean salty? What causes tides?','https://oceanservice.noaa.gov/facts/whysalty.html'],
 ['NOAA Ocean Explorer — Bioluminescence and the deep sea','https://oceanexplorer.noaa.gov/facts/'],
 ['Woods Hole Oceanographic Institution — Ocean zones','https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/'],
 ['Smithsonian Ocean — Coral reefs, sharks and ocean life','https://ocean.si.edu/'],
 ['NOAA Coral Reef Conservation Program — Coral facts','https://coralreef.noaa.gov/'],
 ['NOAA Marine Debris Program — Plastic in the ocean','https://marinedebris.noaa.gov/']
];
})();
