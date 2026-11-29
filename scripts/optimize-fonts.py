"""Rebuild the interface, homepage title and reading fonts with fonttools[woff]."""
import json
from pathlib import Path

from fontTools import subset


def characters(paths):
    codepoints = set(range(32, 127))
    for path in paths:
        codepoints.update(map(ord, path.read_text()))
    return codepoints


pages = Path('src/pages')
interface = [
    *pages.glob('*.astro'),
    Path('src/layouts/Base.astro'),
    Path('src/components/Toolbar.astro'),
    Path('src/lib/blog.ts'),
]
reading = (path for path in Path('src').rglob('*')
           if path.suffix in {'.md', '.astro', '.ts', '.css'} and path.is_file())
fonts = [
    ('harmony-300', 'Light', characters([pages / 'index.astro'])),
    ('harmony-400', 'Regular', characters(reading)),
    ('harmony-ui', 'Regular', characters(interface)),
]
out = Path('public/media')
out.mkdir(parents=True, exist_ok=True)
manifest = []
for filename, weight, codepoints in fonts:
    source = Path(f'fonts/HarmonyOS_Sans_SC_{weight}.ttf')
    destination = out / f'{filename}.woff2'
    options = subset.Options()
    options.flavor = 'woff2'
    options.desubroutinize = True
    font = subset.load_font(str(source), options)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    subset.save_font(font, str(destination), options)
    manifest.append({
        'source': str(source),
        'output': str(destination),
        'sourceBytes': source.stat().st_size,
        'outputBytes': destination.stat().st_size,
        'requestedCodepoints': len(codepoints),
    })
Path('docs/optimized-fonts.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps(manifest, indent=2))
