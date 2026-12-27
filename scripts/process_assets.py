"""Produce game art and offline review page using the existing Pillow installation."""
from pathlib import Path
from hashlib import sha256
import json
import math

from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets'
INDEX = ROOT / 'docs/asset-index.json'
RESAMPLE = Image.Resampling.LANCZOS
records = []
sources = {}


def load(path):
    source = 'design/originals/' + path + '.png'
    im = Image.open(ROOT / source).convert('RGBA')
    sources[path] = source
    return im


def save(im, path, source, box=None, anchor=None, **extra):
    output = OUT / path
    output.parent.mkdir(parents=True, exist_ok=True)
    options = {'quality': 85, 'method': 6} if output.suffix == '.webp' else {'optimize': True}
    im.save(output, **options)
    records.append(dict(path=path, source=sources[source], crop=box, anchor=anchor,
                        width=im.width, height=im.height, bytes=output.stat().st_size,
                        sha256=sha256(output.read_bytes()).hexdigest(), status='processed', **extra))


def boxes(im, cols, rows):
    return [(x*im.width//cols, y*im.height//rows, (x+1)*im.width//cols, (y+1)*im.height//rows)
            for y in range(rows) for x in range(cols)]


def bounds(im, threshold=64):
    return im.getchannel('A').point(lambda p: 255 if p >= threshold else 0).getbbox()


def place(im, size, anchor, scale, baseline=False, source_anchor=None):
    ax, ay = source_anchor or (im.width/2, im.height if baseline else im.height/2)
    resized = im.resize(tuple(max(1, round(n*scale)) for n in im.size), RESAMPLE)
    canvas = Image.new('RGBA', size)
    canvas.alpha_composite(resized, (round(anchor[0]-ax*scale), round(anchor[1]-ay*scale)))
    return canvas


def prepared(im, box, threshold=64):
    cell = im.crop(box)
    cut = bounds(cell, threshold)
    if not cut:
        raise ValueError(f'Empty art in {box}')
    # Keep a small fringe around the measured silhouette.
    cut = (max(0,cut[0]-3),max(0,cut[1]-3),min(cell.width,cut[2]+3),min(cell.height,cut[3]+3))
    return cell.crop(cut), tuple(box[i]+cut[i] if i<2 else box[i-2]+cut[i] for i in range(4))


def sheet(source, names, cols, rows, size, limit, baseline=False, fixed_scale=None, regions=None,
          adjust=None, atlas=True, output=None):
    image = load(source)
    regions = regions or boxes(image, cols, rows)
    if source in ('characters/bobo-actions', 'characters/bobo-expressions', 'props/items'):
        # Exclude narrow slivers of neighboring art at the visible cell margins.
        inset = 12
        regions = [(x0+inset,y0,x1-inset,y1) for x0,y0,x1,y1 in regions]
    if len(names) != len(regions):
        raise ValueError(f'Label count does not match crop count for {source}')
    cells = [prepared(adjust(image, i) if adjust else image, box) for i, box in enumerate(regions)]
    scale = fixed_scale or min(limit/max(max(im.size) for im, _ in cells), 1)
    anchor = (size//2, round(size*.88) if baseline else size//2)
    atlas_image = Image.new('RGBA', (cols*size, rows*size))
    for i, (name, (im, box)) in enumerate(zip(names, cells)):
        sprite = place(im, (size,size), anchor, scale, baseline)
        save(sprite, f'{output or source}/{name}.png', source, box, anchor, scale=scale)
        atlas_image.alpha_composite(sprite, (i%cols*size, i//cols*size))
    if atlas:
        save(atlas_image, f'{source}/atlas.png', source, anchor=anchor,
             atlas=dict(columns=cols, rows=rows, cellSize=size, order=names))


DIRECTIONS = ['down','up','left','right']
sheet('characters/bobo-idle', DIRECTIONS, 4, 1, 256, 190, True, .33)
sheet('characters/bobo-walk', [f'{d}-{i}' for d in DIRECTIONS for i in range(1,5)],
      4, 4, 256, 190, True, .70)
sheet('characters/bobo-actions', ['wave','celebrate','think','collision','surprise','sad','approval','hold-gem'],
      4, 2, 256, 208, True)
sheet('characters/bobo-expressions', ['happy','excited','thinking','confused','surprised','sad','playful','confident'],
      4, 2, 256, 206)

# Portraits are cut from the native masters. The UI needs full silhouettes,
# including ears and decorative marks that extend past equal atlas columns.
for source, name, region in [
    ('characters/bobo-actions', 'cover-wave', (62, 23, 462, 433)),
    ('characters/bobo-expressions', 'avatar-happy', (37, 43, 457, 420)),
    ('characters/bobo-expressions', 'avatar-confused', (1318, 43, 1743, 421)),
]:
    image = load(source)
    portrait, crop = prepared(image, region, threshold=96)
    padded = Image.new('RGBA', (portrait.width + 28, portrait.height + 28))
    padded.alpha_composite(portrait, (14, 14))
    save(padded, f'characters/portraits/{name}.png', source, crop,
         (padded.width // 2, padded.height // 2), scale=1)

# Interior spans read from the visible outlines of each master. Trim square plates
# inside their rounded corners so map cells have no transparent seams.
TILES = {
'training': ([9,323,637,950],[9,323,638,951], 294,
 'floor dark-floor tech-floor glow-floor start goal caution charge wall crate barricade barrier terminal energy-device arrows vent',
 'ttttttttffffffff'),
'forest': ([3,318,632,946],[3,318,633,946], 304,
 'grass dark-grass dirt stone start goal flowers-grass water bush tree rock fence stump mushroom sign flowers',
 'tttttttfffffffff'),
'mine': ([7,321,634,948],[6,321,635,948], 300,
 'rock-floor dark-rock gravel stone start goal rail-straight rail-curve rock-wall boulder gold-ore blue-ore mine-cart support lamp collector',
 'ttttttttffffffff'),
'checkpoint': ([8,322,636,950],[8,321,635,950], 296,
 'floor dark-floor circuit-floor glow-floor start goal light-red light-green wall door-closed door-open barrier switch-off switch-on sensor terminal',
 'ttttttttfftfttff'),
'workshop': ([8,322,636,950],[8,322,635,950], 296,
 'floor dark-floor grip grate start goal caution fault wall crate machine-broken machine-fixed workbench arm toolbox diagnostic',
 'ttttttttffffffff'),
}
for theme,(xs,ys,span,labels,walkable) in TILES.items():
    source=f'tiles/{theme}'
    im=load(source)
    for i,name in enumerate(labels.split()):
        x,y=xs[i%4],ys[i//4]
        box=(x,y,x+span,y+span)
        tile=im.crop(box).convert('RGB').resize((128,128),RESAMPLE)
        # Rails are part of the tile art, and rotations are made by the client.
        ports={'rail-straight':['north','south'],'rail-curve':['east','south']}.get(name)
        pairs={'light-red':'signal-light','light-green':'signal-light','door-closed':'door',
               'door-open':'door','switch-off':'switch','switch-on':'switch',
               'machine-broken':'machine','machine-fixed':'machine'}
        purpose=('rail' if ports else 'start' if name=='start' else 'goal' if name=='goal'
                 else 'state' if name in pairs else 'terrain' if walkable[i]=='t' else 'obstacle')
        save(tile,f'tiles/{theme}/{name}.png',source,box,(64,64),
             id=f'{theme}.{name}', name=name.replace('-',' '), theme=theme,
             walkable=walkable[i]=='t', purpose=purpose, ports=ports, stateGroup=pairs.get(name),
             collision='configurable' if name in ('door-open','door-closed') else 'default')

sheet('props/items',['flag','crate','rock','barricade','battery','key','lock','chest',
                    'switch','teleporter','signal-light','gear'],4,3,128,111,True,atlas=False)
sheet('badges/badges',['command','sequence','loop','condition','debug','hero'],3,2,512,476,atlas=False,
      regions=[tuple(round(v*1536/720) for v in box) for box in
               [(0,0,241,233),(241,0,463,233),(463,0,720,229),
                (0,235,240,480),(240,235,461,480),(462,229,720,480)]])

# Hand-traced safety contours around existing gem outlines, in 720×240 preview coordinates.
GEMS = [
 [(16,154),(18,87),(33,71),(87,51),(123,69),(151,92),(154,156),(110,190),(85,201),(62,193)],
 [(149,117),(160,103),(216,51),(226,51),(287,110),(292,124),(285,143),(235,190),(216,197),(195,185)],
 [(291,100),(301,80),(350,52),(372,52),(408,75),(424,102),(427,152),(400,185),(367,194),(331,192),(300,173)],
 [(422,122),(476,59),(493,47),(512,54),(558,100),(568,123),(560,145),(502,202),(487,202),(432,150)],
 [(563,101),(573,91),(604,88),(626,53),(641,49),(667,85),(700,92),(709,109),(692,142),(694,180),(684,192),(638,184),(597,192),(581,180),(580,147)],
]


def gem_mask(im, index):
    from PIL import ImageChops
    mask=Image.new('L',im.size)
    ImageDraw.Draw(mask).polygon([(round(x*im.width/720),round(y*im.height/240)) for x,y in GEMS[index]],fill=255)
    masked=im.copy()
    masked.putalpha(ImageChops.multiply(im.getchannel('A'),mask.filter(ImageFilter.GaussianBlur(1))))
    return masked


gem_regions=[(max(0,(i*144-30)*2172//720),0,min(2172,((i+1)*144+30)*2172//720),724) for i in range(5)]
gem_names = ['command','sequence','loop','condition','debug']
sheet('gems/gems',gem_names,5,1,256,220,
      regions=gem_regions,adjust=gem_mask,atlas=False)

# Transparent gutters isolate each silhouette without clipping the outline.
gem_edges = [0, 458, 873, 1281, 1695, 2172]
sheet('gems/gems', gem_names, 5, 1, 512, 440, atlas=False, output='gems/v2',
      regions=[(a, 0, b, 724) for a, b in zip(gem_edges, gem_edges[1:])])

# Reward display: the original sheet has transparent gutters on both sides of
# the loop gem. Use the full cell without the small-sprite polygon mask.
loop_box = (873, 161, 1279, 567)
save(load('gems/gems').crop(loop_box), 'reward/v2/loop.png', 'gems/gems',
     loop_box, (203, 203), scale=1)

for name in ('planet','training','forest','mine','checkpoint','workshop','launch'):
    source=f'backgrounds/{name}-bg'
    im=load(source)
    unit=min(im.width//16,im.height//9)
    x,y=(im.width-16*unit)//2,(im.height-9*unit)//2
    box=(x,y,x+16*unit,y+9*unit)
    save(im.crop(box).convert('RGB').resize((1920,1080),RESAMPLE),source+'.webp',source,box)

source='spaceship/spaceship'
im=load(source)
canvas=(1024,1024)
ship_anchor=(512,960)
scale=.78
pivot=(im.width/2,im.height)
save(place(im,canvas,ship_anchor,scale,source_anchor=pivot),source+'.png',source,
     (0,0,*im.size),ship_anchor,scale=scale)
def ship_point(x,y):
    return [round(ship_anchor[0]+(x*im.width/656-pivot[0])*scale),
            round(ship_anchor[1]+(y*im.height/600-pivot[1])*scale)]
ship=dict(units='asset-pixels', canvas=list(canvas), anchor=list(ship_anchor),
          slots=[dict(gem=n, center=ship_point(x,374), displaySize=[88,88])
                 for n,x in zip(['command','sequence','loop','condition','debug'],[181,255,328,401,474])],
          thrusters=[ship_point(90,515),ship_point(566,515)],
          platformMode='embedded-in-launch-bg',
          alternatePlatform=dict(background='backgrounds/planet-bg.webp',
                                 layer='spaceship/launch-platform.png'),
          flameAnchor=[128,16], previewPlacement=dict(shipLeft=.35, shipTop=.21, shipWidth=.30))

source='spaceship/launch-platform'
im=load(source)
layer,box=prepared(im,(0,0,*im.size))
save(place(layer,(1024,512),(512,256), min(976/layer.width,466/layer.height)),
     source+'.png',source,box,(512,256))

source='effects/spaceship-effects'
im=load(source)
# The nozzle and flame are fused in the source. Keep the unobstructed section
# below the nozzle and feather the top of that section into the ship nozzle.
effect_regions=[(53,73,137,151),(221,73,323,174),(391,73,514,182),(554,73,706,184),
                (14,190,172,337),(180,192,353,348),(369,193,536,347),(552,200,709,350)]
for i,(name,region) in enumerate(zip(
    ['flame-low','flame-normal','flame-high','flame-full','smoke','energy-ring','energy-flash','trail'],effect_regions)):
    box=tuple(round(v*(im.width/720 if j%2==0 else im.height/360)) for j,v in enumerate(region))
    layer=im.crop(box)
    position=(128,16) if i<4 else (128,128)
    if i<4:
        alpha=layer.getchannel('A')
        for y in range(min(22,layer.height)):
            line=alpha.crop((0,y,layer.width,y+1)).point(lambda p: round(p*y/22))
            alpha.paste(line,(0,y))
        layer.putalpha(alpha)
    s=min(.59,226/max(layer.size))
    save(place(layer,(256,256),position,s,source_anchor=(layer.width/2,0) if i<4 else None),
         f'effects/{name}.png',source,box,position,statusDetail='review-glow-edge')

(OUT/'spaceship/placement.json').write_text(json.dumps(ship,indent=2)+'\n')
index=json.loads(INDEX.read_text())
for asset in index['assets']:
    actual = sha256((ROOT / asset['archivePath']).read_bytes()).hexdigest()
    if actual != asset['sha256'] or sha256((ROOT / asset['sourcePath']).read_bytes()).hexdigest() != actual:
        raise ValueError(f"Source changed: {asset['sourcePath']}")
    matching=[r for r in records if r['source']==asset['archivePath']]
    asset['outputPaths']=['public/assets/'+r['path'] for r in matching]
    if matching:
        asset['status']='processed'
index.update(schemaVersion=2, futurePathsProvisional=False, derivatives=records,
             configuration={'ship':'public/assets/spaceship/placement.json'},
             preview='public/assets/review.html')
from forest_tiles import register, register_light, register_foliage
register(index)
register_light(index)
register_foliage(index)
from workspace_tiles import register_workspace
register_workspace(index)
from mission_map import register_mission_map
register_mission_map(index)
from course_cover import register_course_cover
register_course_cover(index)
from story import register_story
register_story(index)
from celebration import register_celebration
register_celebration(index)
from collision import register_collision
register_collision(index)
INDEX.write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
template=(ROOT/'scripts/asset-review.html').read_text()
(OUT/'review.html').write_text(template.replace('__ASSET_DATA__',json.dumps({'art':records,'ship':ship})))
print(f'{len(records)} processed images')
