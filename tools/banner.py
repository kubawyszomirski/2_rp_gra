# The banner of the page (Z — 2.48): a collage of five pictures of the game, with its title. Run from the root of the repository, with Pillow
# installed and on macOS (the fonts Impact and Arial Bold of the system):
#   python3 tools/banner.py pl assets/img/banner_pl.jpg
#   python3 tools/banner.py en assets/img/banner_en.jpg
# The two files are recorded in credits_images.txt; the sources and licences of the pictures they are made of are still to be completed there.
import sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

PICTURES = 'assets/img/polish/'
FONTS = '/System/Library/Fonts/Supplemental/'
WIDTH, HEIGHT = 1100, 220
DARK_RED, PAPER = (25, 5, 5), (235, 170, 150)


def fitted(name, width, height, centre=(.5, .5)):
    return ImageOps.fit(Image.open(PICTURES + name).convert('RGB'), (width, height), centering=centre)


def fade(width, height, a, b, c, d):
    """A mask that rises from a to b and falls from c to d (parts of the width), so that a picture melts into the one under it."""
    row = Image.new('L', (width, 1))
    pixels = row.load()
    for x in range(width):
        t = x / width
        value = 0 if t < a or t > d else (t - a) / (b - a) if t < b else 1 if t <= c else (d - t) / (d - c)
        pixels[x, 0] = int(255 * max(0, min(1, value)))
    return row.resize((width, height))


def tinted(picture, black, white):
    return ImageOps.colorize(ImageOps.autocontrast(picture.convert('L')), black, white)


def face(base, name, x, y, scale, a, b, c, d):
    picture = ImageOps.autocontrast(Image.open(PICTURES + name).convert('L')).convert('RGB')
    picture = picture.resize((int(picture.width * scale), int(picture.height * scale)))
    picture = picture.crop((0, -y, picture.width, -y + HEIGHT))
    base.paste(picture, (x, 0), fade(picture.width, HEIGHT, a, b, c, d))


def banner(language):
    base = tinted(fitted('polish_event_strike_rejection.jpg', WIDTH, HEIGHT, (.5, .45)), DARK_RED, PAPER)
    paper = fitted('polish_party_media.jpg', 560, 320, (.5, 0)).rotate(-5, expand=True, fillcolor='white')
    paper = tinted(paper, (90, 10, 10), (255, 240, 225))
    base.paste(paper, (330, -74), fade(paper.width, paper.height, 0, .35, .6, 1).point(lambda v: int(v * .5)))
    flags = fitted('polish_party_direction.jpg', 275, 275, (.5, .6))
    base.paste(flags, (WIDTH - 245, -28), fade(275, 275, 0, .45, 1, 1.01))
    face(base, 'puzak.jpg', 158, -4, .34, .02, .3, .66, 1)
    face(base, 'daszynski.jpg', -18, -4, .315, -.01, 0, .68, 1)
    draw = ImageDraw.Draw(base)
    impact = lambda size: ImageFont.truetype(FONTS + 'Impact.ttf', size)
    x = 392
    draw.text((x, 60), 'PPS', font=impact(88), fill=(214, 24, 24), stroke_width=5, stroke_fill='white')
    if language == 'en':
        for i, line in enumerate(('A  GAME  OF  THE  SECOND', 'POLISH  REPUBLIC')):
            draw.text((x + 158, 71 + 40 * i), line, font=impact(34), fill='white', stroke_width=3, stroke_fill='black')
    else:
        draw.text((x + 158, 92), 'GRA  O  II  RP', font=impact(58), fill='white', stroke_width=4, stroke_fill='black')
    draw.text((x + 4, 172), '1922 - 1939', font=ImageFont.truetype(FONTS + 'Arial Bold.ttf', 18), fill='white', stroke_width=2, stroke_fill='black')
    return base


if __name__ == '__main__':
    banner(sys.argv[1]).save(sys.argv[2], quality=80)
