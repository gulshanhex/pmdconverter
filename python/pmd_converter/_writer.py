"""PageMaker CFB/image writer, ported from src/lib/pmd (MIT).

This intentionally follows the tested JS stream layout, including the TIFF
strip layout and terminating JPEG descriptor. No JavaScript runtime is used.
"""
import math
import struct

SECTOR = 512
END = 0xFFFFFFFE


def read(data, pos, kind='I'):
    return struct.unpack_from('<' + kind, data, pos)[0]


def write(data, pos, value, kind='I'):
    struct.pack_into('<' + kind, data, pos, value)


def align(size, n=64):
    return ((size + n - 1) // n) * n


def rounded(value):
    return math.floor(value + 0.5)  # JavaScript Math.round, including negatives


class PublicationTooLarge(ValueError):
    pass


def open_template(data):
    if (len(data) < 1024 or len(data) > 100_000_000 or
            data[:8] != bytes.fromhex('d0cf11e0a1b11ae1') or
            read(data, 30, 'H') != 9 or read(data, 44) > 109):
        raise ValueError('Invalid PMD template container')

    def block(index):
        result = data[(index + 1) * SECTOR:(index + 2) * SECTOR]
        if len(result) != SECTOR:
            raise ValueError('Invalid PMD sector')
        return result

    fat = []
    for i in range(read(data, 44)):
        fat.extend(struct.unpack('<128I', block(read(data, 76 + i * 4))))
    directory = block(read(data, 48))
    length = read(directory, 248)
    if not 0 < length <= len(data):
        raise ValueError('Invalid PMD stream size')
    index, payload = read(directory, 244), bytearray()
    for pos in range(0, length, SECTOR):
        if index >= len(fat):
            raise ValueError('Invalid PMD chain')
        payload.extend(block(index)[:min(SECTOR, length - pos)])
        index = fat[index]
    if index != END:
        raise ValueError('Invalid PMD stream terminator')
    return data[:SECTOR], directory, payload


def save_publication(template, payload):
    header, directory, _ = template
    blocks = math.ceil(len(payload) / SECTOR)
    fat_count = math.ceil((blocks + 1) / 127)
    if fat_count > 109:
        raise PublicationTooLarge('Rendered page exceeds PMD stream capacity')
    first = fat_count + 1
    data = bytearray((1 + first + blocks) * SECTOR)
    data[:SECTOR], data[SECTOR:2 * SECTOR] = header, directory
    write(data, 44, fat_count)
    write(data, 48, 0)
    for i in range(109):
        write(data, 76 + 4 * i, i + 1 if i < fat_count else 0xFFFFFFFF)
    write(data, SECTOR + 244, first)
    write(data, SECTOR + 248, len(payload))
    data[2 * SECTOR:(1 + first) * SECTOR] = b'\xff' * ((first - 1) * SECTOR)
    for i in range(first + blocks):
        following = END if i in (0, first + blocks - 1) else (0xFFFFFFFD if i < first else i + 1)
        write(data, 2 * SECTOR + i * 4, following)
    data[(first + 1) * SECTOR:(first + 1) * SECTOR + len(payload)] = payload
    return bytes(data)


def commit(payload):
    for pos, value in ((8, 1), (16, 4), (64, 1), (72, 0)):
        write(payload, pos, value, 'H')


def blank_publication(data):
    template = open_template(data)
    commit(template[2])
    return save_publication(template, template[2])


def placement(bounds, shape, width, height, mode):
    page_top = -math.ceil(height / 2)
    page_bottom = page_top + height
    if mode == 'full':
        box = [0, page_top, width, page_bottom]
        return box, box[:]
    if mode == 'uniform':
        m = min(720, math.floor(width * .12), math.floor(height * .12))
        margins = [m, page_top + m, width - m, page_bottom - m]
        scale = min(max(1, width - 2 * m) / width, max(1, height - 2 * m) / height)
        fit_w, fit_h = max(1, rounded(width * scale)), max(1, rounded(height * scale))
        x, y = (width - fit_w) // 2, (height - fit_h) // 2
        return margins, [x, page_top + y, x + fit_w, page_top + y + fit_h]
    if mode == 'template':
        l, t, r, b = bounds
        sl, st, sr, sb = shape
        box = [sl - l, page_top + st - t, width - (r - sr), page_bottom - (b - sb)]
        if box[2] > box[0] and box[3] > box[1]:
            return [max(0, box[0]), max(page_top, box[1]), min(width, box[2]), min(page_bottom, box[3])], box
    p = min(.08, 1080 / max(width, height))
    mx = min(max(0, (width - 1) // 2), max(40, rounded(width * p)))
    my = min(max(0, (height - 1) // 2), max(40, rounded(height * p)))
    margins = [mx, page_top + my, width - mx, page_bottom - my]
    return margins, margins[:]


def image_publication(template_data, width, height, image, dpi, quality, mode):
    import io
    template = open_template(template_data)
    stream = template[2]
    table, count = read(stream, 48), read(stream, 46, 'H')
    entries = bytearray(stream[table:table + count * 16])
    record = lambda index: read(entries, index * 16 + 4)
    setup, rec1, rec17, shape, metadata = [record(i) for i in (0, 1, 17, 20, 23)]
    rect = lambda pos: struct.unpack_from('<4h', stream, pos)
    margins, box = placement(rect(setup + 62), rect(shape + 6), width, height, mode)
    if not (0 < width <= 32767 and 0 < height <= 65534 and box[2] > box[0] and box[3] > box[1]):
        raise ValueError('Page size does not fit PageMaker coordinates')
    encoded = io.BytesIO()
    image.save(encoded, format='JPEG', quality=quality, dpi=(dpi, dpi), subsampling=0)
    jpeg, tiff = encoded.getvalue(), encode_tiff(image, dpi)
    pieces, length = [], 0

    def append(data):
        nonlocal length
        pos = align(length)
        pieces.append((pos, data))
        length = pos + len(data)
        return pos

    body = bytearray(stream[:metadata])
    append(body)

    def write_rect(pos, values):
        for i, value in enumerate(values):
            write(body, pos + i * 2, value, 'h')

    page_top = -math.ceil(height / 2)
    write(body, setup, (body[setup] & ~4) if width > height else (body[setup] | 4), 'B')
    write_rect(setup + 54, [-width, page_top, 0, page_top + height])
    write_rect(setup + 62, [0, page_top, width, page_top + height])
    ml, mt, mr, mb = margins
    spread = [-mr, mt, -ml, mb, ml, mt, mr, mb]
    write_rect(setup + 2234, spread)
    write(body, setup + 2324, page_top, 'h')
    for base, pairs, full in ((rec1, (32, 116), (448,)),
                             (rec17, (68, 152, 576, 660), (484, 992))):
        for i, pos in enumerate(pairs):
            write_rect(base + pos, [-mr, -ml] if i % 2 == 0 else [ml, mr])
        for pos in full:
            write_rect(base + pos, spread)
    write_rect(shape + 6, box)
    for pos in (36, 44):
        write(body, shape + pos, image.width, 'H')
        write(body, shape + pos + 2, image.height, 'H')
    write(body, record(4) + 12, len(jpeg))
    commit(body)

    def put_image(index, data, terminate):
        total = math.ceil(len(data) / 45056) + int(terminate)
        chunks = bytearray(total * 10)
        for i in range(total):
            part = data[i * 45056:(i + 1) * 45056]
            write(chunks, i * 10 + 1, 14, 'B')
            write(chunks, i * 10 + 2, len(part), 'H')
            write(chunks, i * 10 + 4, append(part) if part else 0)
            write(chunks, i * 10 + 8, 65535, 'H')
        write(entries, index * 16 + 2, total, 'H')
        write(entries, index * 16 + 4, append(chunks))

    put_image(21, tiff, False)
    put_image(22, jpeg, True)
    metadata_length = read(entries, 23 * 16 + 2, 'H')
    write(entries, 23 * 16 + 4, append(stream[metadata:metadata + metadata_length]))
    new_table = append(entries)
    for pos in (48, 68):
        write(body, pos, new_table)
    for pos in (22, 26):
        write(body, pos, length)
    payload = bytearray(align(length, SECTOR))
    for pos, part in pieces:
        payload[pos:pos + len(part)] = part
    return save_publication(template, payload)


def encode_tiff(image, dpi):
    """Uncompressed RGB strip TIFF matching the JavaScript writer."""
    width, height = image.size
    pixels = image.tobytes()
    rows = max(1, 65536 // (width * 3))
    strips = [pixels[y * width * 3:min(y + rows, height) * width * 3]
              for y in range(0, height, rows)]
    ifd = align(8 + len(pixels), 2)
    bits = ifd + 2 + 12 * 13 + 4
    resolution, offsets = bits + 6, bits + 6 + 16
    counts = offsets + 4 * len(strips)
    data = bytearray(counts + 4 * len(strips))
    write(data, 0, 0x4949, 'H')
    write(data, 2, 42, 'H')
    write(data, 4, ifd)
    write(data, ifd, 13, 'H')
    tags = [(256, 3, 1, width), (257, 3, 1, height), (258, 3, 3, bits),
            (259, 3, 1, 1), (262, 3, 1, 2),
            (273, 4, len(strips), 8 if len(strips) == 1 else offsets),
            (277, 3, 1, 3), (278, 3, 1, rows),
            (279, 4, len(strips), len(strips[0]) if len(strips) == 1 else counts),
            (282, 5, 1, resolution), (283, 5, 1, resolution + 8),
            (284, 3, 1, 1), (296, 3, 1, 2)]
    for i, tag in enumerate(tags):
        struct.pack_into('<HHII', data, ifd + 2 + i * 12, *tag)
    struct.pack_into('<3H', data, bits, 8, 8, 8)
    struct.pack_into('<4I', data, resolution, dpi, 1, dpi, 1)
    pos = 8
    for i, strip in enumerate(strips):
        write(data, offsets + i * 4, pos)
        write(data, counts + i * 4, len(strip))
        data[pos:pos + len(strip)] = strip
        pos += len(strip)
    return bytes(data)
