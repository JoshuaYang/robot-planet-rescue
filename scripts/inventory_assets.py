"""Run from any directory with existing Pillow: python3 scripts/inventory_assets.py."""
from collections import Counter
from hashlib import sha256
from math import gcd
from pathlib import Path
import json

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def future_paths(category, name, grid):
    if category in ('ui-mockups', 'archive') or name in ('bobo-character-guide', 'bobo-sprite-overview'):
        return []
    base = f'public/assets/{category}/{name}'
    if grid:
        return [f'{base}/{index:02}.png' for index in range(1, grid['count'] + 1)]
    return [base + ('.webp' if category == 'backgrounds' else '.png')]


def main():
    reviewed = json.loads((ROOT / 'scripts/asset-review.json').read_text())
    rows = []
    known = {r['sourcePath'] for r in reviewed} | {r['archivePath'] for r in reviewed}
    extensions = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff', '.avif', '.svg'}
    unknown = {str(p.relative_to(ROOT)) for p in (ROOT / 'design/originals').rglob('*')
               if p.is_file() and p.suffix.lower() in extensions} - known
    if unknown:
        raise ValueError(f'Images need visual review: {sorted(unknown)}')
    for review in reviewed:
        source = ROOT / review['sourcePath']
        target = ROOT / review['archivePath']
        content = source.read_bytes()
        if target.exists() and target.read_bytes() != content:
            raise ValueError(f'Archive collision: {target}')
        with Image.open(source) as im:
            im.load()
            width, height = im.size
            channel = 'A' in im.getbands()
            transparency_key = 'transparency' in im.info
            alpha = im.convert('RGBA').getchannel('A')
            histogram = alpha.histogram()
            factor = gcd(width, height)
            grid = dict(zip(('cols', 'rows', 'count'), review['grid'])) if review['grid'] else None
            if grid and target.stem in ('bobo-idle', 'bobo-walk', 'bobo-actions', 'bobo-expressions'):
                grid['alignmentMeasurement'] = 'alpha >= 128, approximate equal-cell bounds, absolute source pixels, row-major'
                mask = alpha.point(lambda value: 255 if value >= 128 else 0)
                bounds = []
                for row in range(grid['rows']):
                    for col in range(grid['cols']):
                        x, y = col * width // grid['cols'], row * height // grid['rows']
                        cell = mask.crop((x, y, (col+1)*width//grid['cols'], (row+1)*height//grid['rows']))
                        box = cell.getbbox()
                        bounds.append([box[0]+x, box[1]+y, box[2]+x, box[3]+y] if box else None)
                grid['visualBounds'] = bounds
            parts = Path(review['archivePath']).parts
            category = parts[2] if parts[1] == 'originals' else parts[1]
            name = target.stem
            rows.append(dict(**{k: v for k, v in review.items() if k != 'grid'},
                assetId=category + '/' + '/'.join(parts[(3 if parts[1]=='originals' else 2):])[:-4],
                sourceName=source.name, category=category, format=im.format, mode=im.mode,
                width=width, height=height, aspectRatio=f'{width//factor}:{height//factor}',
                bytes=len(content), sha256=sha256(content).hexdigest(),
                alpha=dict(channel=channel, transparencyKey=transparency_key,
                    min=alpha.getextrema()[0], max=alpha.getextrema()[1],
                    zeroPixels=histogram[0], partialPixels=sum(histogram[1:255])),
                atlas=grid, outputPaths=future_paths(category, name, grid),
                status={'archive':'historical', 'ui-mockups':'current-ui-reference'}.get(category,
                    'character-reference' if name in ('bobo-character-guide','bobo-sprite-overview') else 'source-pending-processing')))
    for row in rows:
        target = ROOT / row['archivePath']
        if not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open('xb') as output:
                output.write((ROOT / row['sourcePath']).read_bytes())
        if sha256(target.read_bytes()).hexdigest() != row['sha256']:
            raise ValueError(f'Archive verification failed: {target}')
    hashes = Counter(r['sha256'] for r in rows)
    index = dict(schemaVersion=1, futurePathsProvisional=True, count=len(rows),
                 categories=dict(sorted(Counter(r['category'] for r in rows).items())),
                 duplicateHashes=[h for h, count in hashes.items() if count > 1], assets=rows)
    (ROOT / 'docs/asset-index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n')
    print(index['count'], index['categories'], index['duplicateHashes'])


if __name__ == '__main__':
    main()
