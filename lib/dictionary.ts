// Offline Dictionary System
// Uses a bundled compact wordlist + curated glossary for definitions

// Common English words (compact list for validation)
// This is a subset - in production, would be a larger bundled file
const VALID_WORDS = new Set([
  // 2-letter words
  'am', 'an', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'if', 'in', 'is', 'it',
  'me', 'my', 'no', 'of', 'on', 'or', 'so', 'to', 'up', 'us', 'we',
  // 3-letter words
  'ace', 'act', 'add', 'age', 'ago', 'aid', 'aim', 'air', 'all', 'and', 'ant',
  'any', 'ape', 'arc', 'are', 'ark', 'arm', 'art', 'ash', 'ask', 'ate', 'awe',
  'axe', 'bad', 'bag', 'ban', 'bar', 'bat', 'bay', 'bed', 'bee', 'beg', 'bet',
  'big', 'bin', 'bit', 'bow', 'box', 'boy', 'bud', 'bug', 'bus', 'but', 'buy',
  'cab', 'cam', 'can', 'cap', 'car', 'cat', 'cop', 'cow', 'cry', 'cub', 'cup',
  'cut', 'dad', 'dam', 'day', 'den', 'dew', 'did', 'die', 'dig', 'dim', 'dip',
  'dog', 'dot', 'dry', 'dub', 'dud', 'due', 'dug', 'dye', 'ear', 'eat', 'eel',
  'egg', 'ego', 'elk', 'elm', 'end', 'era', 'eve', 'eye', 'fad', 'fan', 'far',
  'fat', 'fax', 'fed', 'fee', 'few', 'fig', 'fin', 'fir', 'fit', 'fix', 'fly',
  'foe', 'fog', 'for', 'fox', 'fry', 'fun', 'fur', 'gag', 'gap', 'gas', 'gel',
  'gem', 'get', 'gig', 'gin', 'god', 'got', 'gum', 'gun', 'gut', 'guy', 'gym',
  'had', 'ham', 'has', 'hat', 'hay', 'hem', 'hen', 'her', 'hid', 'him', 'hip',
  'his', 'hit', 'hog', 'hop', 'hot', 'how', 'hub', 'hue', 'hug', 'hum', 'hut',
  'ice', 'icy', 'ill', 'imp', 'ink', 'inn', 'ion', 'its', 'ivy', 'jab', 'jam',
  'jar', 'jaw', 'jay', 'jet', 'jig', 'job', 'jog', 'joy', 'jug', 'jut', 'keg',
  'key', 'kid', 'kin', 'kit', 'lab', 'lac', 'lad', 'lag', 'lap', 'law', 'lax',
  'lay', 'led', 'leg', 'let', 'lid', 'lie', 'lip', 'lit', 'log', 'lot', 'low',
  'mad', 'man', 'map', 'mar', 'mat', 'may', 'men', 'met', 'mid', 'mix', 'mob',
  'mom', 'mop', 'mud', 'mug', 'nab', 'nag', 'nap', 'net', 'new', 'nil', 'nip',
  'nit', 'nod', 'nor', 'not', 'now', 'nun', 'nut', 'oak', 'oar', 'oat', 'odd',
  'ode', 'off', 'oft', 'oil', 'old', 'one', 'opt', 'orb', 'ore', 'our', 'out',
  'owe', 'owl', 'own', 'pad', 'pal', 'pan', 'pap', 'par', 'pat', 'paw', 'pay',
  'pea', 'peg', 'pen', 'pep', 'per', 'pet', 'pew', 'pie', 'pig', 'pin', 'pit',
  'ply', 'pod', 'pop', 'pot', 'pro', 'pry', 'pub', 'pug', 'pun', 'pup', 'put',
  'rag', 'ram', 'ran', 'rap', 'rat', 'raw', 'ray', 'red', 'ref', 'rep', 'rib',
  'rid', 'rig', 'rim', 'rip', 'rob', 'rod', 'roe', 'rot', 'row', 'rub', 'rug',
  'rum', 'run', 'rut', 'rye', 'sac', 'sad', 'sag', 'sap', 'sat', 'saw', 'say',
  'sea', 'set', 'sew', 'she', 'shy', 'sin', 'sip', 'sir', 'sis', 'sit', 'six',
  'ski', 'sky', 'sly', 'sob', 'sod', 'son', 'sop', 'sot', 'sow', 'soy', 'spa',
  'spy', 'sty', 'sub', 'sue', 'sum', 'sun', 'sup', 'tab', 'tad', 'tag', 'tan',
  'tap', 'tar', 'tax', 'tea', 'ten', 'the', 'thy', 'tic', 'tie', 'tin', 'tip',
  'toe', 'ton', 'too', 'top', 'tot', 'tow', 'toy', 'try', 'tub', 'tug', 'two',
  'urn', 'use', 'van', 'vat', 'vet', 'via', 'vie', 'vow', 'wad', 'wag', 'war',
  'was', 'wax', 'way', 'web', 'wed', 'wee', 'wet', 'who', 'why', 'wig', 'win',
  'wit', 'woe', 'wok', 'won', 'woo', 'wow', 'yak', 'yam', 'yap', 'yaw', 'yea',
  'yes', 'yet', 'yew', 'yin', 'yip', 'you', 'zap', 'zed', 'zen', 'zig', 'zip',
  'zit', 'zoo',
  // 4-letter words
  'able', 'ache', 'acid', 'acre', 'aged', 'aide', 'also', 'amid', 'area', 'army',
  'aunt', 'away', 'baby', 'back', 'bait', 'bake', 'ball', 'band', 'bank', 'bare',
  'bark', 'barn', 'base', 'bath', 'bead', 'beam', 'bean', 'bear', 'beat', 'beef',
  'been', 'beer', 'bell', 'belt', 'bend', 'bent', 'best', 'bike', 'bill', 'bind',
  'bird', 'bite', 'blue', 'blur', 'boar', 'boat', 'body', 'boil', 'bold', 'bolt',
  'bomb', 'bond', 'bone', 'book', 'boom', 'boot', 'bore', 'born', 'boss', 'both',
  'bowl', 'brim', 'bulk', 'bull', 'bump', 'burn', 'bury', 'bush', 'busy', 'cafe',
  'cage', 'cake', 'calf', 'call', 'calm', 'came', 'camp', 'cape', 'card', 'care',
  'cart', 'case', 'cash', 'cast', 'cave', 'cell', 'chef', 'chew', 'chin', 'chip',
  'chop', 'cite', 'city', 'clam', 'clap', 'claw', 'clay', 'clip', 'club', 'clue',
  'coal', 'coat', 'code', 'coil', 'coin', 'cold', 'come', 'cone', 'cook', 'cool',
  'cope', 'copy', 'cord', 'core', 'cork', 'corn', 'cost', 'cozy', 'crab', 'crew',
  'crib', 'crop', 'crow', 'cube', 'cult', 'curb', 'cure', 'curl', 'cute', 'dame',
  'damp', 'dare', 'dark', 'dart', 'dash', 'data', 'date', 'dawn', 'dead', 'deal',
  'dean', 'dear', 'debt', 'deck', 'deed', 'deem', 'deep', 'deer', 'demo', 'deny',
  'desk', 'dial', 'dice', 'diet', 'dime', 'dine', 'dire', 'dirt', 'disc', 'dish',
  'disk', 'dive', 'dock', 'does', 'doll', 'dome', 'done', 'doom', 'door', 'dose',
  'down', 'drag', 'draw', 'drew', 'drip', 'drop', 'drum', 'dual', 'duck', 'dude',
  'duel', 'duke', 'dull', 'duly', 'dumb', 'dump', 'dune', 'dunk', 'dusk', 'dust',
  'duty', 'each', 'earn', 'ease', 'east', 'easy', 'echo', 'edge', 'edit', 'else',
  'emit', 'envy', 'epic', 'even', 'ever', 'evil', 'exam', 'exit', 'expo', 'face',
  'fact', 'fade', 'fail', 'fair', 'fake', 'fall', 'fame', 'fare', 'farm', 'fast',
  'fate', 'fear', 'feat', 'feed', 'feel', 'fell', 'felt', 'fend', 'fern', 'fest',
  'feud', 'file', 'fill', 'film', 'find', 'fine', 'fire', 'firm', 'fish', 'fist',
  'five', 'flag', 'flak', 'flam', 'flap', 'flat', 'flaw', 'flay', 'flea', 'fled',
  'flee', 'flew', 'flex', 'flip', 'flit', 'flog', 'flop', 'flow', 'flux', 'foam',
  'foci', 'foes', 'foil', 'fold', 'folk', 'fond', 'font', 'food', 'fool', 'foot',
  'ford', 'fore', 'fork', 'form', 'fort', 'foul', 'four', 'fowl', 'foxy', 'fray',
  'free', 'fret', 'frog', 'from', 'fuel', 'full', 'fume', 'fund', 'funk', 'fuse',
  'fuss', 'gain', 'gala', 'gale', 'game', 'gang', 'gape', 'garb', 'gate', 'gave',
  'gaze', 'gear', 'gene', 'germ', 'gets', 'gift', 'gild', 'gilt', 'girl', 'gist',
  'give', 'glad', 'glen', 'glib', 'glim', 'glob', 'glow', 'glue', 'glum', 'glut',
  'gnaw', 'goal', 'goat', 'goes', 'gold', 'golf', 'gone', 'good', 'gore', 'gory',
  'gosh', 'gown', 'grab', 'gram', 'gray', 'grew', 'grey', 'grid', 'grim', 'grin',
  'grip', 'grit', 'grow', 'grub', 'gulf', 'gulp', 'gust', 'guts', 'guys', 'hack',
  'hail', 'hair', 'hale', 'half', 'hall', 'halt', 'hand', 'hang', 'hare', 'harm',
  'harp', 'hash', 'hate', 'haul', 'have', 'hawk', 'haze', 'hazy', 'head', 'heal',
  'heap', 'hear', 'heat', 'heed', 'heel', 'heir', 'held', 'hell', 'helm', 'help',
  'hemp', 'herb', 'herd', 'here', 'hero', 'hide', 'high', 'hike', 'hill', 'hilt',
  'hind', 'hint', 'hire', 'hiss', 'hive', 'hoax', 'hock', 'hogs', 'hold', 'hole',
  'holy', 'home', 'hone', 'hood', 'hook', 'hoop', 'hope', 'horn', 'hose', 'host',
  'hour', 'howl', 'hubs', 'hued', 'hues', 'huge', 'hugs', 'hulk', 'hull', 'hump',
  'hums', 'hung', 'hunk', 'hunt', 'hurl', 'hurt', 'hush', 'hymn', 'icon', 'idea',
  'idle', 'idol', 'inch', 'info', 'into', 'iron', 'isle', 'item', 'jack', 'jade',
  'jail', 'jazz', 'jean', 'jeer', 'jerk', 'jest', 'join', 'joke', 'jolt', 'joys',
  'judge', 'judo', 'jug', 'jump', 'june', 'junk', 'jury', 'just', 'keen', 'keep',
  'kept', 'kick', 'kids', 'kill', 'kind', 'king', 'kink', 'kiss', 'kite', 'knee',
  'knew', 'knit', 'knob', 'knot', 'know', 'lace', 'lack', 'lady', 'laid', 'lair',
  'lake', 'lamb', 'lame', 'lamp', 'land', 'lane', 'lard', 'lark', 'last', 'late',
  'laud', 'lawn', 'laws', 'lazy', 'lead', 'leaf', 'leak', 'lean', 'leap', 'left',
  'lend', 'lens', 'less', 'liar', 'lick', 'lied', 'lien', 'lies', 'life', 'lift',
  'like', 'limb', 'lime', 'limp', 'line', 'link', 'lint', 'lion', 'lips', 'list',
  'live', 'load', 'loaf', 'loan', 'lobe', 'lock', 'loft', 'logo', 'logs', 'lone',
  'long', 'look', 'loom', 'loop', 'loot', 'lord', 'lore', 'lose', 'loss', 'lost',
  'loud', 'love', 'luck', 'lump', 'lung', 'lure', 'lurk', 'lush', 'lust', 'made',
  'maid', 'mail', 'main', 'make', 'male', 'mall', 'mane', 'many', 'mark', 'mars',
  'mash', 'mask', 'mass', 'mast', 'mate', 'math', 'maze', 'meal', 'mean', 'meat',
  'meek', 'meet', 'meld', 'melt', 'memo', 'mend', 'menu', 'mere', 'mesh', 'mess',
  'mice', 'mild', 'mile', 'milk', 'mill', 'mime', 'mind', 'mine', 'mint', 'miss',
  'mist', 'mite', 'mitt', 'moan', 'moat', 'mock', 'mode', 'mold', 'mole', 'monk',
  'mood', 'moon', 'moor', 'more', 'morn', 'moss', 'most', 'moth', 'move', 'much',
  'muck', 'mule', 'mull', 'murk', 'muse', 'mush', 'musk', 'must', 'mute', 'myth',
  'nail', 'name', 'nape', 'navy', 'near', 'neat', 'neck', 'need', 'neon', 'nerd',
  'nest', 'news', 'next', 'nice', 'nick', 'nine', 'node', 'none', 'nook', 'noon',
  'norm', 'nose', 'note', 'noun', 'nude', 'null', 'numb', 'oath', 'obey', 'odds',
  'odor', 'oily', 'okay', 'omen', 'omit', 'once', 'ones', 'only', 'onto', 'oops',
  'ooze', 'open', 'oral', 'orca', 'oven', 'over', 'owed', 'owes', 'owns', 'pace',
  'pack', 'pact', 'page', 'paid', 'pail', 'pain', 'pair', 'pale', 'palm', 'pane',
  'pang', 'park', 'part', 'pass', 'past', 'path', 'pave', 'pawn', 'peak', 'pear',
  'peas', 'peat', 'peck', 'peek', 'peel', 'peer', 'pens', 'perk', 'perm', 'pest',
  'pier', 'pike', 'pile', 'pill', 'pine', 'pink', 'pint', 'pipe', 'pita', 'pits',
  'pity', 'plan', 'play', 'plea', 'plod', 'plop', 'plot', 'plow', 'ploy', 'plug',
  'plum', 'plus', 'pock', 'poem', 'poet', 'poke', 'pole', 'poll', 'polo', 'pomp',
  'pond', 'pony', 'pool', 'poor', 'pope', 'pops', 'pore', 'pork', 'porn', 'port',
  'pose', 'posh', 'post', 'pour', 'pout', 'pray', 'prep', 'prey', 'prim', 'prod',
  'prom', 'prop', 'pros', 'prune', 'puck', 'puff', 'pull', 'pulp', 'pump', 'punk',
  'punt', 'puny', 'pure', 'push', 'puts', 'putt', 'quiz', 'race', 'rack', 'raft',
  'rage', 'raid', 'rail', 'rain', 'rake', 'ramp', 'rang', 'rank', 'rant', 'rare',
  'rash', 'rasp', 'rate', 'rave', 'rays', 'raze', 'read', 'real', 'ream', 'reap',
  'rear', 'reed', 'reef', 'reek', 'reel', 'rely', 'rend', 'rent', 'rest', 'rice',
  'rich', 'ride', 'rift', 'rigs', 'rile', 'rill', 'rims', 'rind', 'ring', 'riot',
  'ripe', 'rips', 'rise', 'risk', 'rite', 'road', 'roam', 'roar', 'robe', 'rock',
  'rode', 'role', 'roll', 'romp', 'roof', 'room', 'root', 'rope', 'rose', 'rosy',
  'rote', 'rout', 'rows', 'rude', 'ruin', 'rule', 'rump', 'rung', 'runs', 'runt',
  'ruse', 'rush', 'rust', 'sack', 'safe', 'saga', 'sage', 'said', 'sail', 'sake',
  'sale', 'salt', 'same', 'sand', 'sane', 'sang', 'sank', 'sash', 'save', 'says',
  'scab', 'scam', 'scan', 'scar', 'seal', 'seam', 'sear', 'seas', 'seat', 'sect',
  'seed', 'seek', 'seem', 'seen', 'seep', 'self', 'sell', 'send', 'sent', 'sept',
  'sewn', 'shag', 'shed', 'shin', 'ship', 'shoe', 'shoo', 'shop', 'shot', 'show',
  'shun', 'shut', 'sick', 'side', 'sift', 'sigh', 'sign', 'silk', 'sill', 'silo',
  'sine', 'sing', 'sink', 'site', 'sits', 'size', 'skim', 'skin', 'skip', 'slab',
  'slag', 'slam', 'slap', 'slat', 'slaw', 'slay', 'sled', 'slew', 'slid', 'slim',
  'slip', 'slit', 'slob', 'slop', 'slot', 'slow', 'slug', 'slum', 'slur', 'smog',
  'snap', 'snare', 'snag', 'snob', 'snore', 'snow', 'snub', 'snug', 'soak', 'soap',
  'soar', 'sock', 'soda', 'sofa', 'soft', 'soil', 'sold', 'sole', 'some', 'song',
  'soon', 'soot', 'sore', 'sort', 'soul', 'soup', 'sour', 'span', 'spar', 'spat',
  'spec', 'sped', 'spew', 'spin', 'spit', 'spot', 'spry', 'spud', 'spun', 'spur',
  'stab', 'stag', 'star', 'stay', 'stem', 'step', 'stew', 'stir', 'stop', 'stub',
  'stud', 'stun', 'such', 'suds', 'suit', 'sulk', 'sumo', 'sump', 'sums', 'sung',
  'sunk', 'sure', 'surf', 'swan', 'swap', 'swat', 'sway', 'swim', 'tack', 'taco',
  'tact', 'tail', 'take', 'tale', 'talk', 'tall', 'tame', 'tank', 'tape', 'taps',
  'tart', 'task', 'taxi', 'teak', 'teal', 'team', 'tear', 'teas', 'tech', 'teem',
  'teen', 'tell', 'temp', 'tend', 'tent', 'term', 'test', 'text', 'than', 'that',
  'thaw', 'them', 'then', 'they', 'thin', 'this', 'thou', 'thud', 'thug', 'thus',
  'tick', 'tide', 'tidy', 'tied', 'tier', 'ties', 'tile', 'till', 'tilt', 'time',
  'tint', 'tiny', 'tips', 'tire', 'toad', 'toast', 'toed', 'toes', 'tofu', 'toga',
  'toil', 'told', 'toll', 'tomb', 'tone', 'tons', 'took', 'tool', 'tops', 'tore',
  'torn', 'tort', 'toss', 'tour', 'town', 'toys', 'tram', 'trap', 'tray', 'tree',
  'trek', 'trim', 'trio', 'trip', 'trod', 'trot', 'true', 'tube', 'tubs', 'tuck',
  'tuft', 'tugs', 'tune', 'turf', 'turn', 'tusk', 'tutor', 'twig', 'twin', 'twit',
  'type', 'ugly', 'undo', 'unit', 'unto', 'upon', 'urge', 'used', 'user', 'uses',
  'vain', 'vale', 'vane', 'vary', 'vase', 'vast', 'veil', 'vein', 'vent', 'verb',
  'very', 'vest', 'veto', 'vibe', 'vice', 'view', 'vile', 'vine', 'visa', 'vise',
  'void', 'volt', 'vote', 'wade', 'wage', 'wail', 'wait', 'wake', 'walk', 'wall',
  'wand', 'want', 'ward', 'warm', 'warn', 'warp', 'wart', 'wary', 'wash', 'wasp',
  'wave', 'wavy', 'waxy', 'ways', 'weak', 'wean', 'wear', 'weed', 'week', 'weep',
  'weld', 'well', 'went', 'wept', 'were', 'west', 'what', 'when', 'whim', 'whip',
  'whir', 'whom', 'wick', 'wide', 'wife', 'wild', 'will', 'wilt', 'wimp', 'wind',
  'wine', 'wing', 'wink', 'wins', 'wipe', 'wire', 'wiry', 'wise', 'wish', 'wisp',
  'with', 'wits', 'woke', 'wolf', 'womb', 'wont', 'wood', 'wool', 'word', 'wore',
  'work', 'worm', 'worn', 'wort', 'wrap', 'wren', 'writ', 'yank', 'yard', 'yarn',
  'yawn', 'year', 'yell', 'yelp', 'yoga', 'yoke', 'yolk', 'yore', 'your', 'zeal',
  'zero', 'zest', 'zinc', 'zone', 'zoom',
  // 5-letter words (common ones)
  'about', 'above', 'abuse', 'actor', 'acute', 'admit', 'adopt', 'adult', 'after',
  'again', 'agent', 'agree', 'ahead', 'alarm', 'album', 'alert', 'alien', 'align',
  'alike', 'alive', 'alley', 'allow', 'alloy', 'alone', 'along', 'alter', 'among',
  'angel', 'anger', 'angle', 'angry', 'anime', 'ankle', 'apart', 'apple', 'apply',
  'arena', 'argue', 'arise', 'armor', 'array', 'arrow', 'asset', 'avoid', 'award',
  'aware', 'awful', 'bacon', 'badge', 'badly', 'basic', 'basis', 'batch', 'beach',
  'beard', 'beast', 'began', 'begin', 'being', 'below', 'bench', 'berry', 'birth',
  'black', 'blade', 'blame', 'blank', 'blast', 'blaze', 'bleed', 'blend', 'bless',
  'blind', 'blink', 'block', 'blond', 'blood', 'bloom', 'blues', 'blunt', 'board',
  'boast', 'boost', 'booth', 'bound', 'brain', 'brake', 'brand', 'brass', 'brave',
  'bread', 'break', 'breed', 'brick', 'bride', 'brief', 'bring', 'broad', 'broke',
  'brook', 'brown', 'brush', 'build', 'built', 'bunch', 'burst', 'buyer', 'cabin',
  'cable', 'camel', 'candy', 'cargo', 'carry', 'catch', 'cause', 'cease', 'chain',
  'chair', 'chalk', 'champ', 'chaos', 'charm', 'chart', 'chase', 'cheap', 'cheat',
  'check', 'cheek', 'cheer', 'chess', 'chest', 'chief', 'child', 'chill', 'china',
  'chord', 'chunk', 'civic', 'civil', 'claim', 'clash', 'class', 'clean', 'clear',
  'clerk', 'click', 'cliff', 'climb', 'cling', 'clock', 'close', 'cloth', 'cloud',
  'coach', 'coast', 'cocoa', 'colon', 'color', 'comet', 'coral', 'couch', 'cough',
  'could', 'count', 'court', 'cover', 'crack', 'craft', 'crane', 'crash', 'crazy',
  'cream', 'creek', 'creep', 'crest', 'crime', 'crisp', 'cross', 'crowd', 'crown',
  'crude', 'cruel', 'crush', 'curve', 'cycle', 'daily', 'dairy', 'dance', 'debut',
  'decay', 'delay', 'delta', 'dense', 'depth', 'devil', 'diary', 'dirty', 'disco',
  'ditch', 'dodge', 'doubt', 'dough', 'dozen', 'draft', 'drain', 'drake', 'drama',
  'drank', 'drawl', 'drawn', 'dread', 'dream', 'dress', 'dried', 'drift', 'drill',
  'drink', 'drive', 'droit', 'drown', 'drugs', 'drunk', 'dusty', 'dwell', 'dying',
  'eager', 'eagle', 'early', 'earth', 'eaten', 'eight', 'elder', 'elect', 'elite',
  'email', 'empty', 'enemy', 'enjoy', 'enter', 'entry', 'equal', 'equip', 'error',
  'essay', 'event', 'every', 'exact', 'exams', 'exist', 'extra', 'faint', 'fairy',
  'faith', 'false', 'fancy', 'fatal', 'fault', 'favor', 'feast', 'fence', 'ferry',
  'fever', 'fiber', 'field', 'fiery', 'fifth', 'fifty', 'fight', 'final', 'first',
  'fixed', 'flame', 'flash', 'flask', 'fleet', 'flesh', 'float', 'flock', 'flood',
  'floor', 'flora', 'flour', 'fluid', 'flush', 'flute', 'focal', 'focus', 'foggy',
  'force', 'forge', 'forth', 'forum', 'fossil', 'found', 'frame', 'frank', 'fraud',
  'freak', 'fresh', 'fried', 'front', 'frost', 'fruit', 'fully', 'funky', 'funny',
  'gamma', 'gauge', 'genre', 'giant', 'given', 'glare', 'glass', 'glaze', 'gleam',
  'globe', 'gloom', 'glory', 'gloss', 'glove', 'glyph', 'grace', 'grade', 'grain',
  'grand', 'grant', 'grape', 'graph', 'grasp', 'grass', 'grave', 'gravy', 'great',
  'greed', 'greek', 'green', 'greet', 'grief', 'grill', 'grind', 'groan', 'groom',
  'gross', 'group', 'grove', 'growl', 'grown', 'guard', 'guess', 'guest', 'guide',
  'guild', 'guilt', 'guise', 'guitar', 'habit', 'handy', 'happy', 'hardy', 'harsh',
  'haste', 'hasty', 'hatch', 'haven', 'hazel', 'heard', 'heart', 'heavy', 'hedge',
  'heist', 'hello', 'hence', 'herbs', 'hinge', 'hobby', 'honey', 'honor', 'horse',
  'hotel', 'hound', 'house', 'human', 'humid', 'humor', 'hurry', 'hyper', 'ideal',
  'image', 'imply', 'inbox', 'index', 'indie', 'inner', 'input', 'intel', 'inter',
  'intro', 'irony', 'issue', 'ivory', 'jeans', 'jelly', 'jewel', 'joint', 'jolly',
  'joust', 'judge', 'juice', 'jumbo', 'jumpy', 'karma', 'kayak', 'kebab', 'kitty',
  'knack', 'knead', 'knife', 'knock', 'label', 'labor', 'lance', 'large', 'laser',
  'latch', 'later', 'laugh', 'layer', 'learn', 'lease', 'least', 'leave', 'legal',
  'lemon', 'level', 'lever', 'light', 'limit', 'linen', 'liner', 'lions', 'liver',
  'lobby', 'local', 'lodge', 'logic', 'login', 'loner', 'loose', 'lorry', 'loser',
  'lotus', 'lower', 'loyal', 'lucky', 'lunar', 'lunch', 'lyric', 'macro', 'magic',
  'major', 'maker', 'mango', 'manor', 'maple', 'march', 'marry', 'marsh', 'match',
  'maybe', 'mayor', 'medal', 'media', 'melon', 'mercy', 'merge', 'merit', 'merry',
  'messy', 'metal', 'meter', 'metro', 'micro', 'midst', 'might', 'minor', 'minus',
  'mirth', 'mixer', 'model', 'modem', 'moist', 'money', 'month', 'moose', 'moral',
  'motor', 'motto', 'mount', 'mouse', 'mouth', 'movie', 'muddy', 'multi', 'music',
  'naive', 'naked', 'nasty', 'naval', 'nerve', 'never', 'newer', 'newly', 'night',
  'ninth', 'noble', 'noise', 'noisy', 'north', 'notch', 'novel', 'nurse', 'nutty',
  'nylon', 'oasis', 'occur', 'ocean', 'offer', 'often', 'olive', 'omega', 'onset',
  'opera', 'optic', 'orbit', 'order', 'organ', 'other', 'ought', 'ounce', 'outer',
  'outgo', 'owned', 'owner', 'oxide', 'ozone', 'paint', 'panda', 'panel', 'panic',
  'paper', 'party', 'pasta', 'paste', 'patch', 'pause', 'peace', 'peach', 'pearl',
  'penny', 'perch', 'peril', 'petty', 'phase', 'phone', 'photo', 'piano', 'piece',
  'pilot', 'pinch', 'pitch', 'pizza', 'place', 'plaid', 'plain', 'plane', 'plant',
  'plate', 'plaza', 'plead', 'pleas', 'pleat', 'pluck', 'plumb', 'plume', 'plump',
  'plush', 'poach', 'point', 'poker', 'polar', 'porch', 'posed', 'poser', 'pound',
  'power', 'prank', 'press', 'price', 'pride', 'prime', 'print', 'prior', 'prism',
  'prize', 'probe', 'promo', 'prone', 'proof', 'prose', 'proud', 'prove', 'prowl',
  'proxy', 'prune', 'psalm', 'pulse', 'punch', 'pupil', 'puppy', 'purse', 'queen',
  'query', 'quest', 'queue', 'quick', 'quiet', 'quilt', 'quirk', 'quota', 'quote',
  'rabbi', 'racer', 'radar', 'radio', 'rainy', 'raise', 'rally', 'ranch', 'range',
  'rapid', 'ratio', 'reach', 'react', 'ready', 'realm', 'rebel', 'recap', 'refer',
  'reign', 'relax', 'relay', 'relic', 'remit', 'renew', 'repay', 'reply', 'reset',
  'resin', 'retro', 'rider', 'ridge', 'rifle', 'right', 'rigid', 'rigor', 'rinse',
  'ripen', 'risen', 'risky', 'rival', 'river', 'roast', 'robot', 'rocky', 'rodeo',
  'rogue', 'roman', 'roomy', 'roots', 'roses', 'rotor', 'rouge', 'rough', 'round',
  'route', 'royal', 'rugby', 'ruler', 'rumor', 'runny', 'rural', 'rusty', 'sadly',
  'saint', 'salad', 'salon', 'salsa', 'salty', 'sandy', 'sauce', 'sauna', 'savor',
  'scale', 'scalp', 'scant', 'scare', 'scarf', 'scary', 'scene', 'scent', 'scope',
  'score', 'scout', 'scrap', 'screw', 'scrub', 'sedan', 'sense', 'serum', 'serve',
  'setup', 'seven', 'sever', 'shade', 'shake', 'shall', 'shame', 'shape', 'share',
  'shark', 'sharp', 'shave', 'sheep', 'sheer', 'sheet', 'shelf', 'shell', 'shift',
  'shine', 'shiny', 'shirt', 'shock', 'shoot', 'shore', 'short', 'shout', 'shown',
  'shrub', 'siege', 'sight', 'sigma', 'silly', 'since', 'siren', 'sixth', 'sixty',
  'skate', 'skill', 'skull', 'slash', 'slate', 'slave', 'sleek', 'sleep', 'slept',
  'slice', 'slide', 'slope', 'slump', 'smart', 'smash', 'smell', 'smile', 'smoke',
  'snack', 'snake', 'sneak', 'sniff', 'solid', 'solve', 'sonic', 'sorry', 'sound',
  'south', 'space', 'spare', 'spark', 'spawn', 'speak', 'spear', 'speed', 'spell',
  'spend', 'spice', 'spicy', 'spike', 'spine', 'spite', 'split', 'spoke', 'spoon',
  'sport', 'spray', 'squad', 'stack', 'staff', 'stage', 'stain', 'stair', 'stake',
  'stall', 'stamp', 'stand', 'stark', 'start', 'state', 'stave', 'steak', 'steal',
  'steam', 'steel', 'steep', 'steer', 'stern', 'stick', 'stiff', 'still', 'sting',
  'stock', 'stomp', 'stone', 'stool', 'store', 'storm', 'story', 'stout', 'stove',
  'strap', 'straw', 'stray', 'strip', 'stuck', 'study', 'stuff', 'stump', 'style',
  'sugar', 'suite', 'sunny', 'super', 'surge', 'sushi', 'swamp', 'swarm', 'swear',
  'sweat', 'sweep', 'sweet', 'swept', 'swift', 'swing', 'swipe', 'sword', 'swore',
  'sworn', 'swung', 'syrup', 'table', 'taboo', 'tacky', 'taken', 'tally', 'talon',
  'tango', 'tapir', 'tardy', 'taste', 'tasty', 'teach', 'tease', 'teeth', 'tempo',
  'tenor', 'tenth', 'tepid', 'terms', 'terra', 'thank', 'theft', 'their', 'theme',
  'there', 'these', 'thick', 'thief', 'thigh', 'thing', 'think', 'third', 'thorn',
  'those', 'three', 'threw', 'throw', 'thumb', 'tiger', 'tight', 'timer', 'tired',
  'title', 'toast', 'today', 'token', 'tonal', 'topic', 'torch', 'total', 'touch',
  'tough', 'towel', 'tower', 'toxic', 'trace', 'track', 'trade', 'trail', 'train',
  'trait', 'trash', 'trawl', 'treat', 'trend', 'trial', 'tribe', 'trick', 'tried',
  'troop', 'trout', 'truck', 'truly', 'trump', 'trunk', 'trust', 'truth', 'tulip',
  'tumor', 'tuned', 'tuner', 'turbo', 'tutor', 'twice', 'twist', 'tying', 'ultra',
  'uncle', 'under', 'undue', 'unfair', 'unfit', 'union', 'unite', 'unity', 'until',
  'upper', 'upset', 'urban', 'usage', 'usher', 'usual', 'utter', 'valid', 'valor',
  'value', 'vapor', 'vault', 'vegan', 'venom', 'venue', 'verge', 'verse', 'video',
  'vigor', 'vinyl', 'viola', 'viral', 'virus', 'visit', 'visor', 'vista', 'vital',
  'vivid', 'vocal', 'vodka', 'vogue', 'voice', 'voila', 'voter', 'vouch', 'vowel',
  'wafer', 'wagon', 'waist', 'waltz', 'watch', 'water', 'watts', 'weary', 'weave',
  'wedge', 'weigh', 'weird', 'whale', 'wheat', 'wheel', 'where', 'which', 'while',
  'whine', 'whisk', 'white', 'whole', 'whose', 'widen', 'wider', 'widow', 'width',
  'wield', 'witch', 'woman', 'woods', 'woozy', 'world', 'worry', 'worse', 'worst',
  'worth', 'would', 'wound', 'woven', 'wrath', 'wreck', 'wrest', 'wring', 'wrist',
  'write', 'wrong', 'wrote', 'yacht', 'yearn', 'yeast', 'yield', 'young', 'youth',
  'zebra', 'zesty', 'zombi',
  // 6+ letter words
  'aboard', 'absorb', 'access', 'accord', 'accuse', 'across', 'action', 'actual',
  'admire', 'advice', 'advise', 'affair', 'affect', 'afford', 'afraid', 'agency',
  'agenda', 'almost', 'always', 'amount', 'anchor', 'animal', 'annual', 'answer',
  'anyone', 'appeal', 'appear', 'around', 'arrive', 'artist', 'aspect', 'assert',
  'assess', 'assign', 'assist', 'assume', 'attack', 'attend', 'author', 'autumn',
  'avenue', 'backup', 'banner', 'barely', 'barrel', 'basket', 'battle', 'beauty',
  'became', 'become', 'before', 'behalf', 'behave', 'behind', 'belief', 'belong',
  'beside', 'beyond', 'bishop', 'bitter', 'blanket', 'border', 'borrow', 'bottle',
  'bottom', 'bought', 'bounce', 'branch', 'breath', 'bridge', 'bright', 'broken',
  'bronze', 'brother', 'browse', 'budget', 'buffer', 'burden', 'button', 'called',
  'camera', 'campus', 'cancer', 'canvas', 'carbon', 'career', 'castle', 'casual',
  'caught', 'center', 'centre', 'chance', 'change', 'charge', 'choice', 'choose',
  'chosen', 'church', 'circle', 'client', 'closed', 'closer', 'coffee', 'colony',
  'column', 'combat', 'comedy', 'coming', 'commit', 'common', 'comply', 'copper',
  'corner', 'cosmic', 'costly', 'cotton', 'county', 'couple', 'course', 'cousin',
  'create', 'credit', 'crisis', 'custom', 'damage', 'danger', 'dealer', 'debate',
  'decade', 'decent', 'decide', 'defeat', 'defend', 'define', 'degree', 'demand',
  'depend', 'deputy', 'desert', 'design', 'desire', 'detail', 'detect', 'device',
  'devote', 'differ', 'dinner', 'direct', 'doctor', 'dollar', 'domain', 'double',
  'dragon', 'drawer', 'driven', 'driver', 'during', 'easily', 'eating', 'editor',
  'effect', 'effort', 'eighth', 'either', 'eleven', 'emerge', 'empire', 'employ',
  'enable', 'ending', 'energy', 'engage', 'engine', 'enough', 'ensure', 'entire',
  'entity', 'equity', 'escape', 'estate', 'ethnic', 'evolve', 'exceed', 'except',
  'excuse', 'expand', 'expect', 'expert', 'export', 'extend', 'extent', 'fabric',
  'factor', 'fairly', 'fallen', 'family', 'famous', 'farmer', 'father', 'fellow',
  'female', 'figure', 'filter', 'finale', 'finder', 'finger', 'finish', 'fiscal',
  'flight', 'flower', 'flying', 'follow', 'forced', 'forest', 'forget', 'formal',
  'format', 'former', 'fossil', 'foster', 'fought', 'fourth', 'freeze', 'french',
  'friend', 'frozen', 'future', 'galaxy', 'gallon', 'garden', 'gather', 'gender',
  'gently', 'german', 'giving', 'global', 'golden', 'govern', 'grants', 'ground',
  'growth', 'guilty', 'guitar', 'handful', 'handle', 'happen', 'harbor', 'hardly',
  'hazard', 'headed', 'health', 'heaven', 'helped', 'hidden', 'holder', 'honest',
  'horror', 'hunter', 'hybrid', 'ignore', 'impact', 'import', 'impose', 'income',
  'indeed', 'infant', 'inform', 'injury', 'inline', 'insect', 'inside', 'insist',
  'intact', 'intend', 'intent', 'invest', 'island', 'itself', 'jacket', 'jersey',
  'jointly', 'jungle', 'junior', 'killer', 'knight', 'labour', 'ladder', 'laptop',
  'launch', 'lawyer', 'layout', 'leader', 'league', 'learnt', 'legacy', 'legend',
  'length', 'lesson', 'letter', 'liable', 'likely', 'linear', 'liquid', 'listen',
  'little', 'lively', 'living', 'locate', 'lonely', 'looked', 'losing', 'lovely',
  'lumber', 'luxury', 'mainly', 'making', 'manage', 'manner', 'margin', 'marine',
  'market', 'master', 'matrix', 'matter', 'mature', 'medium', 'member', 'memory',
  'mental', 'mentor', 'method', 'middle', 'mighty', 'miller', 'minute', 'mirror',
  'mobile', 'modern', 'modest', 'modify', 'moment', 'monkey', 'mosque', 'mostly',
  'mother', 'motion', 'moving', 'murder', 'muscle', 'museum', 'myself', 'namely',
  'narrow', 'nation', 'native', 'nature', 'nearby', 'nearly', 'needle', 'neural',
  'nicely', 'nobody', 'normal', 'notice', 'notion', 'number', 'object', 'obtain',
  'occupy', 'office', 'offset', 'oldest', 'online', 'openly', 'option', 'orange',
  'origin', 'others', 'outfit', 'output', 'parish', 'partly', 'patent', 'patrol',
  'patron', 'paying', 'people', 'pepper', 'period', 'permit', 'person', 'phrase',
  'picked', 'planet', 'player', 'please', 'pledge', 'plenty', 'pocket', 'poetry',
  'police', 'policy', 'polish', 'polite', 'poorly', 'portal', 'poster', 'potato',
  'potter', 'powder', 'praise', 'prefer', 'pretty', 'primer', 'prince', 'prison',
  'profit', 'proper', 'proven', 'public', 'purple', 'pursue', 'puzzle', 'rabbit',
  'racial', 'radius', 'random', 'ranger', 'rating', 'reader', 'really', 'reason',
  'recall', 'recent', 'record', 'reduce', 'reform', 'refuge', 'refuse', 'regard',
  'regime', 'region', 'relate', 'relief', 'remain', 'remote', 'remove', 'render',
  'rental', 'repair', 'repeat', 'report', 'rescue', 'resist', 'resort', 'result',
  'retail', 'retain', 'retire', 'return', 'reveal', 'review', 'reward', 'rhythm',
  'riding', 'rising', 'robust', 'rocket', 'rubber', 'ruling', 'runner', 'sacred',
  'safely', 'safety', 'sailor', 'salary', 'sample', 'saving', 'saying', 'scheme',
  'school', 'script', 'search', 'season', 'second', 'secret', 'sector', 'secure',
  'seeing', 'select', 'seller', 'senate', 'senior', 'series', 'server', 'settle',
  'severe', 'shadow', 'shared', 'shield', 'should', 'shower', 'signal', 'silent',
  'silver', 'simple', 'simply', 'singer', 'single', 'sister', 'slight', 'smooth',
  'soccer', 'social', 'socket', 'solely', 'sooner', 'sought', 'source', 'speech',
  'sphere', 'spirit', 'spread', 'spring', 'square', 'stable', 'stated', 'status',
  'steady', 'stolen', 'stored', 'strain', 'strand', 'stream', 'street', 'stress',
  'strict', 'strike', 'string', 'strong', 'struck', 'studio', 'stupid', 'submit',
  'subtle', 'suburb', 'sudden', 'suffer', 'summit', 'summer', 'sunday', 'sunset',
  'superb', 'supply', 'surely', 'survey', 'switch', 'symbol', 'syntax', 'system',
  'tackle', 'taking', 'talent', 'target', 'temple', 'tender', 'tennis', 'terror',
  'thanks', 'theory', 'thirty', 'though', 'threat', 'thrown', 'ticket', 'timber',
  'timing', 'tissue', 'toward', 'trader', 'travel', 'treaty', 'tribal', 'tricks',
  'triple', 'trophy', 'trying', 'tunnel', 'turkey', 'twelve', 'twenty', 'unable',
  'unique', 'united', 'unless', 'unlike', 'update', 'upload', 'upward', 'urgent',
  'useful', 'valley', 'varied', 'vendor', 'verbal', 'versus', 'vessel', 'victim',
  'viewer', 'virgin', 'virtue', 'vision', 'visual', 'volume', 'voting', 'voyage',
  'walker', 'wallet', 'warmth', 'wealth', 'weapon', 'weekly', 'weight', 'widely',
  'widget', 'wilson', 'window', 'winner', 'winter', 'wisdom', 'within', 'wizard',
  'wonder', 'wooden', 'worker', 'worthy', 'wright', 'writer', 'yellow', 'zombie',
]);

// Curated glossary with definitions for common words
const GLOSSARY: Record<string, { definition: string; example: string }> = {
  'craft': {
    definition: 'An activity involving skill in making things by hand; or a boat or ship',
    example: 'She learned the craft of pottery from her grandmother.',
  },
  'forge': {
    definition: 'To create or develop something; or a blacksmith\'s workshop',
    example: 'They worked to forge a new alliance between the nations.',
  },
  'word': {
    definition: 'A single distinct meaningful element of speech or writing',
    example: 'Choose your words carefully when writing.',
  },
  'letter': {
    definition: 'A character representing one or more sounds used in speech',
    example: 'The word "cat" has three letters.',
  },
  'spell': {
    definition: 'To write or name the letters that form a word',
    example: 'Can you spell your name for me?',
  },
  'draft': {
    definition: 'A preliminary version of a piece of writing; or to draw up a document',
    example: 'I\'ll send you the first draft tomorrow.',
  },
  'quest': {
    definition: 'A long or arduous search for something',
    example: 'The knights embarked on a quest for the Holy Grail.',
  },
  'guild': {
    definition: 'An association of people for mutual aid or the pursuit of a common goal',
    example: 'The merchants formed a guild to protect their interests.',
  },
  'smith': {
    definition: 'A worker in metal; or a surname derived from this occupation',
    example: 'The blacksmith forged a new sword.',
  },
  'anvil': {
    definition: 'A heavy iron block on which metal is hammered and shaped',
    example: 'The smith placed the hot metal on the anvil.',
  },
  'rare': {
    definition: 'Not occurring very often; unusual',
    example: 'A solar eclipse is a rare event.',
  },
  'bonus': {
    definition: 'Something given in addition to what is usual or expected',
    example: 'Employees received a bonus at the end of the year.',
  },
  'medal': {
    definition: 'A metal disc given as an award for achievement',
    example: 'She won a gold medal in the Olympics.',
  },
  'score': {
    definition: 'The number of points achieved in a game or test',
    example: 'The final score was 3 to 1.',
  },
  'learn': {
    definition: 'To gain knowledge or skill by studying or experience',
    example: 'It takes time to learn a new language.',
  },
  'quick': {
    definition: 'Moving fast or doing something in a short time',
    example: 'She gave a quick response to the question.',
  },
  'sharp': {
    definition: 'Having an edge or point that can cut or pierce',
    example: 'Be careful with that sharp knife.',
  },
  'bright': {
    definition: 'Giving out or reflecting much light',
    example: 'The sun was bright in the clear sky.',
  },
  'clever': {
    definition: 'Quick to understand, learn, and devise or apply ideas',
    example: 'She came up with a clever solution.',
  },
  'wisdom': {
    definition: 'The quality of having experience, knowledge, and good judgment',
    example: 'With age comes wisdom.',
  },
  'puzzle': {
    definition: 'A game or problem that tests ingenuity or knowledge',
    example: 'I enjoy solving crossword puzzles.',
  },
  'riddle': {
    definition: 'A question or statement requiring thought to answer or understand',
    example: 'Can you solve this riddle?',
  },
  'scribe': {
    definition: 'A person who copies out documents; a writer',
    example: 'The ancient scribe carefully wrote on the papyrus.',
  },
  'quill': {
    definition: 'A pen made from a bird\'s feather',
    example: 'Authors once wrote with quill and ink.',
  },
  'scroll': {
    definition: 'A roll of parchment or paper for writing on',
    example: 'The ancient scroll contained valuable texts.',
  },
  'blend': {
    definition: 'To mix together different things',
    example: 'Blend the ingredients until smooth.',
  },
  'swift': {
    definition: 'Happening quickly or promptly',
    example: 'The swift river carried the boat downstream.',
  },
  'jewel': {
    definition: 'A precious stone used to decorate valuable objects',
    example: 'The crown was adorned with jewels.',
  },
  'prize': {
    definition: 'A thing given as a reward for victory or achievement',
    example: 'She won first prize in the competition.',
  },
  'glory': {
    definition: 'High renown or honor won by notable achievements',
    example: 'The team achieved glory through their victory.',
  },
  'quest': {
    definition: 'A long search for something',
    example: 'The hero went on a quest to find the treasure.',
  },
};

class DictionaryManager {
  private words: Set<string> = VALID_WORDS;
  private glossary: Record<string, { definition: string; example: string }> = GLOSSARY;

  isValidWord(word: string): boolean {
    const normalized = this.normalize(word);
    return this.words.has(normalized);
  }

  private normalize(word: string): string {
    return word.toLowerCase().trim();
  }

  getDefinition(word: string): { definition: string; example: string } {
    const normalized = this.normalize(word);

    if (this.glossary[normalized]) {
      return this.glossary[normalized];
    }

    return {
      definition: 'No definition available yet',
      example: `The word "${word}" was used in the game.`,
    };
  }

  // Get learn cards for submitted words
  getLearnCards(words: string[], limit: number = 2): Array<{ word: string; definition: string; example: string }> {
    const cards: Array<{ word: string; definition: string; example: string }> = [];
    const shuffled = [...words].sort(() => Math.random() - 0.5);

    for (const word of shuffled) {
      if (cards.length >= limit) break;

      const data = this.getDefinition(word);
      cards.push({
        word: word.toUpperCase(),
        ...data,
      });
    }

    return cards;
  }

  // Check if word contains specific letters
  containsLetters(word: string, letters: string[]): boolean {
    const wordLower = word.toLowerCase();
    return letters.every((letter) => wordLower.includes(letter.toLowerCase()));
  }

  // Check if word starts with prefix
  hasPrefix(word: string, prefix: string): boolean {
    return word.toLowerCase().startsWith(prefix.toLowerCase());
  }

  // Check if word ends with suffix
  hasSuffix(word: string, suffix: string): boolean {
    return word.toLowerCase().endsWith(suffix.toLowerCase());
  }

  // Count vowels in word
  countVowels(word: string): number {
    return (word.toLowerCase().match(/[aeiou]/g) || []).length;
  }

  // Count consonants in word
  countConsonants(word: string): number {
    return (word.toLowerCase().match(/[bcdfghjklmnpqrstvwxyz]/g) || []).length;
  }

  // Check if word avoids certain letter
  avoidsLetter(word: string, letter: string): boolean {
    return !word.toLowerCase().includes(letter.toLowerCase());
  }

  // Check if word contains rare letter (J, Q, X, Z)
  hasRareLetter(word: string): boolean {
    return /[jqxz]/i.test(word);
  }

  // Get word stats
  getWordStats(word: string): {
    length: number;
    vowels: number;
    consonants: number;
    hasRare: boolean;
    rareLetters: string[];
  } {
    const rareLetters = (word.toLowerCase().match(/[jqxz]/g) || []);
    return {
      length: word.length,
      vowels: this.countVowels(word),
      consonants: this.countConsonants(word),
      hasRare: rareLetters.length > 0,
      rareLetters: [...new Set(rareLetters)],
    };
  }
}

export const dictionary = new DictionaryManager();
