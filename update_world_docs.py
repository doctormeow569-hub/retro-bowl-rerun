import re
base='/tmp/mainwt/'
chg='''## Optional Campus View and NFL City View foundation

- Added `expansion/world-view.js`, the first Living Campus View and NFL City View batch. Campus View and City View are both optional and OFF by default. The native Options menu now has a `WORLD VIEW` row showing ON or OFF; users can switch back to traditional franchise menus at any time.
- Added an original procedural pixel-art canvas world: elevated top-down buildings, roads, sidewalks, trees, shadows, animated flags, walking fans, moving vehicles, weather overlays, day and night phases and a compact minimap. No external assets are loaded and rendering starts only when the world opens.
- Added 19 functional college Campus buildings with 7 campus presets and 18 NFL City buildings with 6 city presets. Buildings open existing screens: Recruiting Center opens native recruiting, Athletics and Operations open League Rules, and NFL buildings open Franchise Central or the native NFL franchise screens.
- Added layout editor foundations: select and move buildings on a grid, rotate, undo, redo, choose a preset and reset the visual layout. Invalid or overlapping placements are rejected. Facility levels and football progress are kept.
- NFL facility levels read native `RBC27FranchiseCore.office(state).facilities`. NFL upgrades use native coaching credits and native effects. Campus facility levels are visual in this batch and do not add new football bonuses.
- World settings persist in the franchise save through `RBC27.saveFields` key `rb_expansion_world_v1`, with a localStorage fallback. Existing saves receive valid default layouts without changing finances, stadium data or facility upgrades.
- This batch covers the foundation, renderer, camera, basic layouts, shortcuts, persistence and NFL facility integration. Game-day changes, construction, interiors, office scenes, museums, historical environments and editor import/export remain tracked in `DEVELOPMENT_ROADMAP.md` section 9.

'''
p=base+'CHANGELOG.md';s=open(p).read()
if '## Optional Campus View and NFL City View foundation' not in s:
    open(p,'w').write(chg+s)

status_bullet="- Latest batch: optional Campus View and NFL City View foundation (`expansion/world-view.js`). Both views are OFF by default and toggled in the native Options `WORLD VIEW` row or saved settings. Adds a procedural pixel-art canvas world, pan/zoom/touch/pinch/keyboard camera, 19 campus buildings and 18 NFL city buildings with 7 college and 6 NFL presets, building selection panel, existing-menu shortcuts, grid move/rotate/undo/redo/reset layout, weather/day-night overlays, minimap and saved settings in `rb_expansion_world_v1`. NFL facility levels read `RBC27FranchiseCore.office(state).facilities` and upgrades use native coaching credits. Campus levels stay visual in this batch. No external assets and no rendering while closed.\n"
p=base+'DEVELOPMENT_STATUS.md';s=open(p).read()
if 'Latest batch: optional Campus View' not in s:
    marker='- No changes to native engine identity, controls, saves, or pixel art.'
    s=s.replace(marker,status_bullet+marker)
if 'expansion/world-view.js' not in s:
    s=s.replace('- Tests: `.github/workflows/expansion-tests.yml`', '- World view: `expansion/world-view.js` stores optional OFF-by-default settings and layouts, draws the pixel canvas world, maps buildings to existing screens and uses native NFL facilities. `world-view.test.mjs` is in `.github/workflows/expansion-tests.yml`; `pages.yml` copies `expansion-world-view.js` and adds its script tag.\n- Tests: `.github/workflows/expansion-tests.yml`')
open(p,'w').write(s)

p=base+'ROADMAP.md';s=open(p).read()
row='| Living Campus View / NFL City View | In progress | First batch: `expansion/world-view.js` optional OFF-by-default pixel canvas Campus and City worlds, 7 college and 6 NFL presets, 19 campus and 18 city buildings, existing-menu shortcuts, move/rotate/undo/redo/reset, weather/day-night overlays, minimap, saved settings, native NFL facility upgrades. Full 46-part assignment tracked in `DEVELOPMENT_ROADMAP.md` section 9. |\n'
if 'Living Campus View / NFL City View' not in s:
    anchor='| Ultimate NFL Franchise / GM / Owner |'
    i=s.find(anchor)
    if i>=0:
        j=s.find('\n',i)
        s=s[:j+1]+row+s[j+1:]
    else:
        s=s.replace('\n', '\n'+row,1)
open(p,'w').write(s)

host='<h2>Optional Campus View and NFL City View foundation</h2><ul><li>Campus View and NFL City View are now available as optional pixel-art worlds. Both are OFF by default. The native Options menu has a WORLD VIEW row showing ON or OFF, and the world always has a TRADITIONAL VIEW button.</li><li>Added 19 campus buildings and 18 NFL city buildings with 7 college and 6 NFL layout presets. Buildings open existing screens such as native recruiting, League Rules, Franchise Central and native NFL franchise screens.</li><li>Added a procedural pixel canvas renderer with roads, trees, flags, walking fans, vehicles, weather, day and night, minimap and camera controls for drag, wheel, pinch and keyboard.</li><li>Added a layout editor foundation for moving and rotating buildings, undo/redo, presets and visual reset. Facility levels and franchise progress are kept.</li><li>NFL facility upgrades use native coaching credits and native facility effects. Campus facility levels are visual only in this batch.</li></ul>'
p=base+'expansion/host.html';s=open(p).read()
if 'Optional Campus View and NFL City View foundation' not in s:
    i=s.find('<h2>')
    s=s[:i]+host+s[i:]
open(p,'w').write(s)

rows=[
('WV1','Optional Campus View / City View, OFF by default, instant traditional switch','Implemented'),
('WV2','Pixel-art visual direction','In progress'),
('WV3','College campus layout','Implemented'),
('WV4','NFL city layout','Implemented'),
('WV5','Interactive buildings open native management menus','Implemented'),
('WV6','Campus and city customization','In progress'),
('WV7','Building upgrade system','In progress'),
('WV8','Stadium visual progression','In progress'),
('WV9','Construction and renovations','Not started'),
('WV10','Living campus population','In progress'),
('WV11','Living NFL city district','In progress'),
('WV12','Game-day transformation','Not started'),
('WV13','Team arrival presentation','Not started'),
('WV14','Campus recruiting visits','Not started'),
('WV15','Signing day celebrations','Not started'),
('WV16','NFL Draft war room','In progress'),
('WV17','Free agency and trade events','Not started'),
('WV18','Weather and seasonal changes','In progress'),
('WV19','Dynamic day and night','In progress'),
('WV20','Program growth','In progress'),
('WV21','NFL franchise growth','In progress'),
('WV22','Team-specific architecture','Not started'),
('WV23','Historical campus and city view','Not started'),
('WV24','Franchise relocation integration','Not started'),
('WV25','Trophy museum','Not started'),
('WV26','Championship plaza','Not started'),
('WV27','Championship parades','Not started'),
('WV28','Rivalry week','Not started'),
('WV29','Player and coach interactions','Not started'),
('WV30','Personal coach office','Not started'),
('WV31','General manager office','In progress'),
('WV32','Owner office','In progress'),
('WV33','Team locker room','Not started'),
('WV34','Interior building views','Not started'),
('WV35','Team store and merchandise','Not started'),
('WV36','Fan entertainment district','In progress'),
('WV37','Campus academic and player support','In progress'),
('WV38','World map and navigation','Implemented'),
('WV39','World editor','In progress'),
('WV40','Team world presets','Implemented'),
('WV41','World view settings','In progress'),
('WV42','Performance optimization','In progress'),
('WV43','Save compatibility','Implemented'),
('WV44','Accessibility','In progress'),
('WV45','Development order','In progress'),
('WV46','Development requirements','In progress'),
]
notes={
'WV1':'`expansion/world-view.js` stores `campusView:false` and `cityView:false` defaults in `rb_expansion_world_v1`. Native Options row `WorldView` shows ON/OFF and opens settings or the world. TRADITIONAL VIEW closes the world. No essential function is map-only.',
'WV2':'Original procedural canvas pixel rendering: elevated top-down buildings with outlines and shadows, team accent roofs, roads, sidewalks, trees, flags, pixel fans/vehicles, rain/snow/fog, day/night overlays and pixel font. Detailed sprite atlases, seasonal decorations and construction visuals are pending.',
'WV3':'19 buildings in `campusBuildings`: stadium, operations, athletics, recruiting, indoor practice, outdoor practice, weight room, medical, academic, dormitories, dining hall, student union, team store, trophy museum, media, alumni, parking, entrance and student tailgating. 7 presets exist; all presets currently share the modular base layout with different stadium size and accent.',
'WV4':'18 buildings in `cityBuildings`: stadium, HQ, GM office, ownership office, training, practice fields, scouting HQ, medical, draft war room, team store, media studio, Hall of Fame museum, fan entertainment district, restaurants, hotels, parking, transportation and championship plaza. 6 presets exist; modular base layout.',
'WV5':'Building panels show real team/record/facility data and action buttons. Campus: recruiting opens native `RBC27RecruitScreen.open("season")`; athletics/operations/stadium open `RBUDynastyRules.open()`. City: Franchise Central tabs for schedule, roster, contracts, setup, depth chart, home and standings; scouting, war room and Hall of Fame open native `RBC27ProLeague.franchise()`. No duplicate management data is created. Buildings without a dedicated system use the nearest real screen until their system exists.',
'WV6':'Move buildings on the 30x18 grid in EDIT LAYOUT mode; rejects out-of-bounds and overlaps. Rotate, undo, redo, cycle presets and reset visual layout keep facility progress. Road/sidewalk/tree/landscaping/banner/statue/parking/entrance editing and import/export are pending.',
'WV7':'NFL Weight/Training, Medical and Operations/Stadium levels read native `office(state).facilities[1,2,0]` (1-10) and change building drawing. Upgrade button calls native `RBC27FranchiseCore.upgrade(state,"facility",i)` using real coaching credits. College facility levels are visual only; no new bonuses invented.',
'WV8':'Stadium drawing shows tiers, upper decks, lights, scoreboards and team ends based on native facility/preset level. Stadium Management integration, attendance sync, banners, field designs and in-game appearance are pending.',
'WV9':'Not started. No construction costs, timeline, scaffolding, crews, temporary restrictions or sandbox instant build yet.',
'WV10':'Lightweight pooled fans walk along the main path; count drops in low-performance and reduced-motion modes. Calendar/schedule-driven students, recruits, bands, buses, alumni and maintenance are pending.',
'WV11':'Lightweight fans and vehicles move through the district; count is capped and reduces in low-performance mode. Media trucks, team buses, tailgating groups, traffic queues and championship crowds are pending.',
'WV12':'Not started. No attendance/fan-support/opponent/importance-driven game-day transformation or rivalry intensity yet.',
'WV13':'Not started. No bus arrival, tunnel or matchup arrival sequence yet.',
'WV14':'Not started. Native recruiting opens from Recruiting Center, but no visual tour, visit sequence or recruit panel yet.',
'WV15':'Not started. No commitment announcements or National Signing Day event yet.',
'WV16':'Draft War Room building exists and opens native NFL franchise screens; no scouts/boards/coaches scene or draft-night presentation yet.',
'WV17':'Not started. No transaction arrival/press conference events yet.',
'WV18':'Weather overlay cycles sunny, overcast, rain, fog and snow; `weatherEffects` setting disables it. Location probabilities, seasons, time-of-year and native weather reuse/sync are pending.',
'WV19':'Morning, afternoon, sunset and night phases set sky overlay, lit windows, street/stadium lights. Kickoff-time synchronization and richer team-colored lighting are pending.',
'WV20':'Preset stadium size and accent provide starting visual levels. Finances/prestige/facility-investment-driven campus growth and monuments are pending.',
'WV21':'NFL facility levels reflect native investments; district growth from performance, support, market and ownership is pending.',
'WV22':'Team accent colors are used in building roofs. Verified reference research and original per-team architecture are pending; no proprietary assets copied.',
'WV23':'Not started. Era/historical stadium and city adaptation is pending.',
'WV24':'Not started. Relocation district updates and redesign are pending.',
'WV25':'Not started. Buildings only shortcut to native/current history-related screens; no interactive trophy list with season/player inspection yet.',
'WV26':'Not started. Plaza building exists visually; achievement-unlocked monuments are pending.',
'WV27':'Not started. No parade sequence yet.',
'WV28':'Not started. No rivalry-week visual changes yet.',
'WV29':'Not started. No selectable roster members with real identity panels yet.',
'WV30':'Not started. No coach office interior yet.',
'WV31':'GM office shortcut opens Contracts, Depth Chart and related Franchise Central tabs; dedicated interior and memorabilia are pending.',
'WV32':'Ownership office shortcut opens Franchise Setup; dedicated owner interior and deeper finance/ticket/relocation controls are pending.',
'WV33':'Not started. No locker room interior or selection yet.',
'WV34':'Not started. No walkable interiors yet.',
'WV35':'Not started. Store building exists visually and opens Home; merchandise and sales systems are pending.',
'WV36':'Fan district and restaurants exist visually and open Home/Schedule; ownership revenue and fan satisfaction links are pending.',
'WV37':'Academic center, medical, dining and dorms exist visually with existing-screen shortcuts; eligibility/development/recovery/recruiting effects are pending.',
'WV38':'Drag pan, mouse wheel zoom, two-pointer pinch zoom, arrow-key pan, +/- zoom, 0 reset, Escape close panel, building tap/click, minimap, quick bar, reset camera, preset, edit, settings and TRADITIONAL VIEW. High-contrast indicators and full touch-button alternatives pending.',
'WV39':'Editor foundation supports selecting/moving buildings on grid with bounds/overlap validation, rotation flag, undo/redo and reset; JSON import/export with safe validation, roads, decorations, landscaping and stadium surroundings pending.',
'WV40':'7 college presets and 6 NFL presets are selectable and saved; currently modular base layout with preset stadium level/accent. Unique layouts per preset are pending.',
'WV41':'Saved pixel settings menu covers Campus/City toggles, default view, crowds, vehicles, weather, day/night, construction animations, championship celebrations, interiors, reduced motion, low performance, camera speed, zoom and graphics quality. Ambient sound is stored but no audio playback yet. Construction/interior/championship toggles are reserved for future scenes.',
'WV42':'Lazy creation on open, requestAnimationFrame paused when closed/hidden, low-performance 150ms throttle, reduced-motion 200ms, capped agents, no external assets. Sprite atlases, cached static background, viewport culling and compressed textures pending.',
'WV43':'Validated `rb_expansion_world_v1` SaveField with defaults, layout validation, reset without losing progress and save/load tests. Migration tests for every legacy shape pending.',
'WV44':'Reduced-motion CSS and setting, aria labels/status, aria-pressed, focus-visible outlines, touch targets, keyboard navigation, traditional menu alternative. High-contrast indicator mode and interface scale pending.',
'WV45':'Steps 1-8 foundation implemented and tested. Steps 9-24 are partial or pending as listed above. Continue in this order before decorative extras.',
'WV46':'Original canvas art, native engine/screen reuse, no separate game, saves preserved, docs synced. Verify Chromebook/mobile performance and live deployment before announcing.',
}
s=open(base+'DEVELOPMENT_ROADMAP.md').read()
if '## 9. Living Campus View' not in s:
    out='\n---\n\n## 9. Living Campus View & NFL City View assignment\n\nFirst batch: `expansion/world-view.js` and `expansion/world-view.test.mjs`. Both views are optional and OFF by default. The world opens existing management screens and never replaces native systems. Status values match the project status list.\n\n| ID | Requirement | Status | Implemented / remaining work |\n| --- | --- | --- | --- |\n'
    for rid,req,st in rows:
        out+=f'| {rid} | {req} | {st} | {notes[rid]} |\n'
    out+='''
### Resume point

- Next World View batches, in requested development order: (9) construction and renovation system; (10) stadium visual progression tied to stadium management; (11) deeper customization including roads, landscaping, banners, monuments and import/export; (12) calendar-driven population and game-day transformation; (13) weather/lighting synchronization; (14) recruiting visits and draft events; (15) trophy museum, championship monuments and celebrations; (16) coach/GM/owner office interiors and locker room; (17) historical and era environments and relocation; (18) editor import/export validation; (19) performance and accessibility refinements.
- Before every new batch: check `git status`, remote pull requests and live site. Run `node --test expansion/world-view.test.mjs` plus the other expansion tests. Verify the live build and asset before announcing deployment.
- Do not start v0.7.3 menu music until all v0.7.2 work is finished, tested and polished.
'''
    s=s.rstrip()+'\n'+out
open(base+'DEVELOPMENT_ROADMAP.md','w').write(s)
print('docs updated')
