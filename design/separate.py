"""Split a photo into a blue and a coral halftone plate.  usage: separate.py <photo dir> <out dir> [names...]"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

BLUE, CORAL = np.array([75, 95, 242]) / 255, np.array([255, 90, 72]) / 255
rng = np.random.default_rng(7)

def screen(shape, cell, deg):
    y, x = np.mgrid[:shape[0], :shape[1]]
    a = np.deg2rad(deg)
    u, v = (x*np.cos(a) + y*np.sin(a))*2*np.pi/cell, (y*np.cos(a) - x*np.sin(a))*2*np.pi/cell
    return .5 + .25*(np.cos(u) + np.cos(v))

def plate(cov, cell, deg):
    """coverage 0..1 -> anti-aliased dots, with slight ink break-up in the solids"""
    dots = np.clip((cov - (1 - screen(cov.shape, cell, deg)))*cell*.9 + .5, 0, 1)
    dots[cov >= .985] = 1; dots[cov <= .015] = 0
    speck = nd.gaussian_filter(rng.standard_normal(cov.shape), .8)
    return dots*np.where(speck > .82, .55, 1)

def tint(p, ink): return 1 - p[..., None]*(1 - ink)

def tone(im, lo=2, hi=98):
    g = np.asarray(im.convert('L'), float)
    a, b = np.percentile(g, [lo, hi]); g = np.clip((g - a)/(b - a), 0, 1)
    return np.clip(g + .55*(g - nd.gaussian_filter(g, 14)), 0, 1)

def soften(m, size, r=1.6):
    m = nd.gaussian_filter(m.astype(float), r, mode='nearest')
    return np.asarray(Image.fromarray((m*255).astype('uint8')).resize(size, Image.BICUBIC), float)/255

def traced(n, size, to=None):
    """hand-traced outline on a 640x800 grid, moved from its tracing box to the printed crop"""
    to = to or FACES[n][1]; fr = TRACE_BOX.get(n, to); m = Image.new('L', (640, 800))
    move = lambda v, k, s: ((fr[k] + v/s*(fr[k+2] - fr[k])) - to[k])/(to[k+2] - to[k])*s
    ImageDraw.Draw(m).polygon([(move(x, 0, 640), move(y, 1, 800)) for x, y in TRACED[n]], fill=1)
    return soften(np.asarray(m), size, 3)

def crop(im, box, size):
    w, h = im.size
    return im.crop([int(box[0]*w), int(box[1]*h), int(box[2]*w), int(box[3]*h)]).resize(size, Image.LANCZOS)

def save(a, path): Image.fromarray((np.clip(a, 0, 1)*255).astype('uint8')).quantize(24, dither=0).save(path, optimize=True)

TRACED = {
 'paolo': [(0,692),(80,655),(160,605),(215,570),(238,552),(205,525),(165,460),(140,400),(112,345),(95,310),(68,285),(52,220),(62,165),(95,135),(140,108),(200,86),(270,90),(330,108),(385,130),(420,170),(432,238),(458,268),(455,330),(438,372),(440,440),(462,520),(495,545),(570,565),(640,598),(640,800),(0,800)],
 'paolo-full': [(12,800),(20,748),(42,696),(67,650),(102,628),(138,598),(186,560),(234,530),(230,502),(205,472),(173,424),(160,376),(152,336),(138,308),(118,276),(106,240),(106,192),(118,160),(154,124),(192,104),(224,101),(275,112),(320,132),(352,156),(371,200),(376,240),(392,256),(394,296),(385,352),(379,388),(387,448),(400,496),(422,514),(448,524),(512,554),(557,584),(595,612),(618,644),(640,680),(640,800)],
 'linh': [(0,455),(40,440),(85,432),(60,400),(62,350),(80,280),(95,190),(120,130),(165,75),(215,52),(270,62),(310,95),(345,145),(385,215),(410,290),(440,350),(480,420),(515,490),(540,560),(545,640),(545,720),(550,800),(0,800)],
 'tala': [(130,800),(140,730),(165,660),(180,610),(160,560),(170,500),(152,420),(150,330),(155,260),(180,180),(205,120),(250,80),(310,58),(370,70),(415,105),(445,155),(470,220),(490,290),(500,360),(512,440),(560,490),(590,550),(600,610),(605,690),(598,760),(590,800)],
 'suda': [(0,580),(60,560),(112,545),(180,512),(240,487),(205,440),(175,380),(158,320),(150,285),(138,245),(140,190),(140,130),(165,75),(215,35),(290,14),(350,25),(410,65),(450,110),(465,170),(468,232),(485,245),(470,300),(440,345),(432,400),(436,460),(500,485),(570,512),(610,510),(640,522),(640,800),(0,800)],
 'mika': [(0,590),(40,555),(120,530),(190,505),(225,470),(235,400),(200,350),(170,280),(158,210),(165,150),(190,100),(230,60),(290,42),(350,48),(410,80),(445,130),(460,190),(470,240),(462,295),(435,315),(412,360),(408,420),(425,470),(470,510),(550,545),(610,565),(640,590),(640,800),(0,800)],
 'rafael': [(32,800),(45,680),(100,625),(170,580),(225,540),(235,500),(215,425),(196,395),(194,345),(205,320),(198,250),(205,170),(240,120),(290,92),(340,95),(390,115),(420,155),(436,230),(436,330),(435,380),(420,430),(402,440),(398,510),(420,535),(480,575),(550,610),(585,655),(595,800)],
 'arif': [(0,800),(10,770),(80,725),(150,685),(205,650),(205,595),(180,540),(168,480),(150,470),(120,420),(110,370),(125,352),(140,352),(130,290),(125,215),(150,155),(200,110),(260,85),(330,76),(390,88),(430,118),(480,118),(515,160),(528,200),(525,290),(512,375),(545,370),(540,420),(510,470),(482,485),(470,545),(440,600),(438,650),(480,685),(560,715),(640,750),(640,800)],
 'aisyah': [(0,560),(60,500),(120,465),(165,430),(205,400),(190,350),(175,280),(168,210),(180,150),(215,105),(260,78),(310,68),(365,75),(410,105),(440,150),(452,200),(448,280),(435,360),(450,400),(530,415),(580,465),(640,590),(640,800),(0,800)]}
# the area of the photo each outline was traced on, where it is not the printed crop
TRACE_BOX = {'mika': (0, 0, 1, .92), 'rafael': (0, .04, 1, 1), 'tala': (.12, .16, .86, .90)}
# three fruits, traced on a 592x800 grid
FRUIT = [[(140,166),(175,165),(215,185),(250,225),(275,280),(287,340),(283,400),(262,440),(230,465),(190,460),(150,435),(105,395),(70,340),(57,290),(65,245),(95,205)],
 [(445,53),(480,58),(508,85),(517,130),(505,180),(470,235),(430,275),(385,290),(340,285),(305,255),(280,210),(273,160),(285,115),(325,75),(380,55)],
 [(400,298),(445,305),(485,340),(515,390),(526,440),(522,490),(500,545),(470,575),(430,572),(385,550),(340,510),(308,465),(290,415),(288,370),(305,330),(345,305)]]

# photo id, crop box, track (whose ink fills the backdrop)
FACES = {
 'paolo':  ('1642060603505-e716140d45d2', (.10, .03, .82, .93), 'craft'),
 'arif':   ('1518725522904-4b3939358342', (.05, .08, .97, .85), 'code'),
 'linh':   ('1758600587839-56ba05596c69', (.47, .00, .85, .86), 'code'),
 'mika':   ('1665615836067-e3af47d210b3', (.14, .01, .86, .61), 'craft'),
 'aisyah': ('1770908714581-be644af7044f', (.21, .10, .81, .84), 'code'),
 'rafael': ('1734830268394-6c4a1f165af1', (.12, .06, .88, 1.0), 'code'),
 'tala':   ('1684598273404-2d94d7a7ce2f', (.21, .17, .73, .69), 'craft'),
 'suda':   ('1661635577898-4bd9049fe8f8', (.06, .00, .94, .74), 'craft')}
SIZE = (880, 1100)

def inks(g): return np.clip((.60 - g)*2.3, 0, 1), np.clip(1.0 - .98*g, 0, 1)   # shadows, midtones

def face(src, out, n):
    pid, box, track = FACES[n]
    im = crop(Image.open(f'{src}/{pid}.jpg'), box, SIZE); g = tone(im)
    m = traced(n, SIZE)
    key, mid = inks(g); field = 1 - m
    c, b = (mid*m, np.maximum(key*m, field)) if track == 'craft' else (np.maximum(key*m, field), mid*m)
    c = nd.shift(c, (3, -4), order=1, mode='nearest')
    save(tint(plate(b, 8, 75), BLUE)*tint(plate(c, 8, 45), CORAL), f'{out}/face-{n}.png')
    return m.mean()

def plates(src, out, n, pid, box, size, cell, mask=None, lead='coral'):
    im = crop(Image.open(f'{src}/{pid}.jpg'), box, size); g = tone(im); m = mask(im) if mask else 1
    key, mid = inks(g); b, c = (key, mid) if lead == 'coral' else (mid, key)
    save(tint(plate(b*m, cell, 75), BLUE), f'{out}/{n}-blue.png')
    save(tint(plate(c*m, cell, 45), CORAL), f'{out}/{n}-coral.png')

def plums(src, out, cell=15):
    """fruit prints in both inks, the cast shadow only in blue"""
    im = crop(Image.open(f'{src}/1637715204478-c00c57d776aa.jpg'), (.06, .06, .92, .99), (1720, 2325))
    fr = Image.new('L', (592, 800)); d = ImageDraw.Draw(fr)
    for p in FRUIT: d.polygon(p, fill=1)
    m = soften(np.asarray(fr), im.size, 4); m = nd.gaussian_filter(np.clip((m - .5)*6 + .5, 0, 1), 2)
    a = np.asarray(im, float); g = tone(im, 1, 99)
    shade = nd.gaussian_filter(np.clip((165 - a.mean(-1))/50, 0, 1), 2)*(1 - m)
    save(tint(plate(np.maximum(np.clip((.78 - g)*1.7, 0, 1)*m, shade), cell, 75), BLUE), f'{out}/plums-blue.png')
    save(tint(plate(np.clip(1.12 - .62*g, 0, 1)*m, cell, 45), CORAL), f'{out}/plums-coral.png')

def stall(src, out, name, size, fruits, cell=9):
    """loose plums for the ticket prices.  fruits: (which, centre x, centre y, height, turn, stem?) back to front"""
    im = crop(Image.open(f'{src}/1637715204478-c00c57d776aa.jpg'), (.06, .06, .92, .99), (1720, 2325))
    g = tone(im, 1, 99); blue = np.clip((.78 - g)*1.7, 0, 1); coral = np.clip(1.12 - .62*g, 0, 1)
    W, H = size; B, C = np.zeros((H, W)), np.zeros((H, W)); laid = []
    for n, cx, cy, h, turn, stem in fruits:
        p = np.array(FRUIT[n])*1720/592; x0, y0 = p.min(0).astype(int); x1, y1 = p.max(0).astype(int); k = h/(y1 - y0)
        m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([tuple(q) for q in p], fill=255)
        def place(a, dx=0, dy=0):
            t = Image.fromarray(a.astype('uint8')).crop((x0, y0, x1, y1)).resize((int((x1 - x0)*k), int(h)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True)
            o = Image.new('L', size); o.paste(t, (int(cx - t.width/2 + dx), int(cy - t.height/2 + dy))); return np.asarray(o, float)/255
        full = np.asarray(m, float)
        sm = np.clip((nd.gaussian_filter(place(full), h*.02) - .5)*8 + .5, 0, 1)
        laid.append((sm, place(blue*255), place(coral*255), nd.shift(sm, (h*.17, -h*.2), order=1), cx, cy, h, stem))
    for f in laid: B = np.maximum(B, f[3])
    A = B.copy()   # everything outside the fruit, stems and shadows stays transparent
    for sm, b, c, _, cx, cy, h, stem in laid:
        if stem:
            o = Image.new('L', size); d = ImageDraw.Draw(o); sx, sy = stem
            for t in np.linspace(0, 1, 60):
                x = cx + sx*h*(.3 + .3*t*t); y = cy - h*(.36 + .36*t); r = h*(.013 + .022*max(0, t - .85)/.15); d.ellipse([x - r, y - r*sy, x + r, y + r*sy], fill=255)
            B = np.maximum(B, np.asarray(o, float)/255); A = np.maximum(A, B)
        gap = np.clip((nd.gaussian_filter(sm, 3) - .04)*12, 0, 1)
        B = B*(1 - gap) + b*sm; C = C*(1 - gap) + c*sm; A = np.maximum(A, gap)
    rgb = tint(plate(B, cell, 75), BLUE)*tint(plate(C, cell, 45), CORAL)
    Image.fromarray((np.dstack([np.clip(rgb, 0, 1), A])*255).astype('uint8'), 'RGBA').save(f'{out}/{name}.png', optimize=True)

JEEPNEY = [(246,112),(252,92),(282,72),(420,56),(446,38),(500,26),(532,60),(594,64),(602,94),(640,118),(690,164),(696,232),(692,384),(668,396),(655,430),(572,545),(556,562),(530,612),(500,650),(468,657),(436,640),(424,640),(420,652),(330,652),(240,645),(180,635),(130,606),(30,588),(24,560),(44,526),(28,502),(28,384),(48,384),(50,490),(90,500),(74,460),(84,434),(110,424),(104,404),(150,396),(150,370),(186,350),(214,345),(246,316),(242,232),(246,150)]

def printed(out, name):
    """both finished plates of an artwork, overprinted"""
    return np.prod([np.asarray(Image.open(f'{out}/{name}-{k}.png').convert('RGB'), float)/255 for k in ('blue', 'coral')], 0)

def cutouts(out):
    """moving parts for the scroll scenes: one jeepney, three plums and their shadows, on clear ground"""
    def put(name, a, m): Image.fromarray((np.dstack([a, m])*255).astype('uint8'), 'RGBA').save(f'{out}/{name}.png', optimize=True)
    a = printed(out, 'jeepney'); H, W = a.shape[:2]
    m = Image.new('L', (760, 686)); ImageDraw.Draw(m).polygon(JEEPNEY, fill=1); m = soften(np.asarray(m), (W, H), 1)
    put('jeepney-cut', a, np.clip((m - .5)*4 + .5, 0, 1))
    a = printed(out, 'plums')*np.array([255, 221, 224])/255; f = 1720/592
    for n, p in zip('abc', FRUIT):
        q = np.array(p)*f; x0, y0 = (q.min(0) - 14).astype(int); x1, y1 = (q.max(0) + 14).astype(int)
        m = Image.new('L', (592, 800)); ImageDraw.Draw(m).polygon(p, fill=1); m = soften(np.asarray(m), (1720, 2325), 4)[y0:y1, x0:x1]
        m = np.clip((m - .5)*14 + .5, 0, 1); print(n, x0, y0, x1, y1)
        put(f'plum-{n}', a[y0:y1, x0:x1], m); put(f'plum-{n}-shadow', np.ones((*m.shape, 3))*BLUE, m)

JOBS = {
 'cutouts': lambda s, o: cutouts(o),
 **{f'reg-{n}': lambda s, o, n=n: plates(s, o, f'reg-{n}', *FACES[n][:2], SIZE, 9, lambda i: traced(n, i.size), 'blue') for n in ('paolo', 'suda', 'arif')},
 'ticket-student': lambda s, o: stall(s, o, 'ticket-student', (560, 560), [(1, 300, 350, 285, 20, (.2, 1))]),
 'ticket-regular': lambda s, o: stall(s, o, 'ticket-regular', (640, 560), [(0, 350, 312, 340, -12, (-.2, 1))]),
 'ticket-studio':  lambda s, o: stall(s, o, 'ticket-studio', (1120, 560), [(0, 420, 205, 258, 35, None), (1, 685, 208, 258, -8, (.3, 1)), (2, 250, 366, 265, 60, None), (0, 835, 352, 270, -30, None), (1, 555, 356, 272, 75, None)]),
 'plums':   lambda s, o: plums(s, o),
 'jeepney': lambda s, o: plates(s, o, 'jeepney', '1750015818641-566e07d3681b', (.08, .12, 1, .95), (1840, 1660), 11),
 'binondo': lambda s, o: plates(s, o, 'binondo', '1742657203832-c7a5682a829b', (0, .22, 1, .86), (1600, 1365), 9),
 'duo-paolo': lambda s, o: plates(s, o, 'duo-paolo', FACES['paolo'][0], (0, 0, 1, 1), (2000, 2000), 13, lambda i: traced('paolo-full', i.size, (0, 0, 1, 1))),
 'duo-linh':  lambda s, o: plates(s, o, 'duo-linh', *FACES['linh'][:2], (1440, 1800), 13, lambda i: traced('linh', i.size), 'blue'),
}
if __name__ == '__main__':
    src, out, names = sys.argv[1], sys.argv[2], sys.argv[3:] or [*FACES, *JOBS]
    for n in names:
        print(n, round(face(src, out, n), 2) if n in FACES else JOBS[n](src, out) or 'ok')
