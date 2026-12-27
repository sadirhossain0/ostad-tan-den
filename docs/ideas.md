# Ideas to come back to

Collected from game-making reels. "In" means the game has it, "later" means it could help, "no" means it does not suit this game.

## Look

| Idea | State |
|---|---|
| Physically based paint, rubber, metal; scanned textures | in |
| Normal maps and relief on the road | in (relief on computers only) |
| Copies drawn in one go (trees, people, cars) | in |
| Clouds with volume | in, `js/megh.js` |
| Mirror in the wet road | in, `js/post.js`; phones get lamp streaks instead |
| Light bouncing between surfaces | in, computers only |
| Glow on lamps and signs | in, computers only |
| Beams under street lamps, headlight beams, sunbeams | in; plain cones on phones |
| Film colours per weather | in, computers only |
| Spray, flying dirt, lit smoke | in, `js/fx.js` |
| Skid marks and ruts | in, `js/daag.js` |
| Chipped paint on edges | in, computers only |
| Motion blur, own vehicle kept sharp | in, computers only |
| Lacquer and metal flakes in paint, live reflections on one's own car | in; live reflections on computers only |
| Hot air over the road and behind the exhaust | in, computers only |
| Light through leaves | in, `js/flora.js` |
| Rooms seen through windows (interior mapping) | later, good for the city at night |
| Stretched flare on headlights | later |
| Shadows in several steps by distance | later, if near shadows look soft |
| Blur for each passing car by its own speed | later |
| Ready-made car models from Sketchfab | later, only ones whose licence allows it; few look like cars in Bangladesh |

## Rain

In: overcast light, darkened wet ground, puddles, rings, splashes, stretched reflections, drops on the windscreen.
Later: fogged glass from inside, drips from awnings and roofs, wet heavy cloth on umbrellas, rain lit up only in front of lamps, splash crowns on stalls.

## Water

Later, for Boga lake or a river ferry: Gerstner waves, floating that follows the waves, foam on crests, water that gets darker with depth.
Also later: lightning in a storm, cloth that moves on banners and awnings, stalls that break into pieces when hit.

## Speed

In: nothing drawn behind the eye, fewer details far away, particles reused, places built from numbers instead of files.
Later: skip what is hidden behind buildings, paint the light of fixed lamps into the ground, a smaller voice file (it is the largest one).

## Street life

In: stains, cracks, litter and leaves on the ground; crowds; traffic that decides for itself; low sun in haze; a real walk cycle for people.
Later: hands that reach for the door or the rail when getting on, traffic that is hit and pushed with full physics.

## Way of working

Give each part (own vehicle, cockpit, buildings, road and trees, shops, buses and trucks, people and animals) to one maker.
After each round a new judge, who built none of it, looks at pictures, gives a mark out of ten and lists at most twelve of the most fake-looking things, worst first.

## Desktop version, after the web version is finished

Decided: later, not now. Nothing is installed yet. None of these run in the browser game as they are.

| Tool | What it would give |
|---|---|
| [Godot](https://github.com/godotengine/godot) | the engine itself: Windows, Mac, Linux, Android |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) | crashes, tipping buses, loads that fall off |
| [Terrain3D](https://github.com/TokisanGames/Terrain3D) | the hills of Sajek and Boga, in Godot |
| [Effekseer](https://github.com/effekseer/Effekseer) | smoke, sparks, spray |
| [Recast Navigation](https://github.com/recastnavigation/recastnavigation) | people and animals finding their way |
| Material Maker | road, wall and rust textures |
| ozz-animation | walking and sitting people |
| meshoptimizer | lighter models, also useful for the web version |
| FastNoise Lite | ground and cloud noise |
| Voxel Tools | diggable ground, probably not needed |
| [Wicked Engine](https://github.com/turanszkij/WickedEngine) | an engine of its own, instead of Godot, not together with it |

First step then: choose the engine, since that decides which of the others can be used. Check each licence before use.
A quicker way to a desktop game is to wrap the web version in an app window; the look and the play stay the same.

More tools from the reels, also for then:

| Tool | What it would give |
|---|---|
| [Rapier](https://github.com/dimforge/rapier) | physics that also runs in a browser: the one to try first for better crashes in the web version |
| [Blender link for Claude](https://github.com/ahujasid/mcp-for-blender) | hand-made models; needs Blender open on a computer |
| [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) | a 3D model from one picture; needs a strong graphics card |
| [godogen](https://github.com/htdt/godogen) | help with starting a Godot project |
| [Game studio agents](https://github.com/Donchitos/Claude-Code-Game-Studios) | ready-made helper roles |
| [ACE-Step](https://github.com/ACE-Music/ACE-Step-1.5) | music for the radio |
| [Chatterbox](https://github.com/resemble-ai/chatterbox) | voices; checked: it does not speak Bangla |

Not needed: Babylon.js and Phaser (the game already runs on three.js), Unity link, Blockbench and Pixelorama (blocky and pixel looks), ComfyUI.

## Claude skills in this project

In `.claude/`, so every Claude session on this repository has them:

- **godogen** (MIT): `engine-guide` (three.js, Godot and others) and `asset-gen` (pictures, 3D and sound; most of it needs paid keys or a strong graphics card).
- **Game Studios** (MIT): 75 skills and 49 helper roles for design, art, sound, testing and release. `/start` is the way in.

Left out on purpose: the Game Studios settings and automatic scripts, because they change permissions and run on every action, and its `code-review`, `help` and `settings`, because Claude has its own.
