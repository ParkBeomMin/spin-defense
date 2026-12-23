// flag-icons 7.9.0 (MIT) 4x3 SVG → assets/nation/flags.webp (칸 96x72, 8열). 순서는 index.html NATIONS와 같아야 한다
// 사용: node build_flags.cjs <flag-icons 폴더> <출력 폴더>  (sharp 필요)
const sharp = require('sharp'), path = require('path');
const CC = 'kr jp us tw hk cn gb ca au nz de fr es pt it nl be ch at se no dk fi pl cz ua tr br mx ar cl co pe in id th vn ph my sg sa ae eg za'.split(' ');
(async () => {
  const [, , src, out] = process.argv, cols = 8, w = 96, h = 72;
  const cells = await Promise.all(CC.map(async (c, i) => ({ input: await sharp(path.join(src, 'flags/4x3', c + '.svg'), { density: 144 }).resize(w, h, { fit: 'fill' }).png().toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })));
  await sharp({ create: { width: cols * w, height: Math.ceil(CC.length / cols) * h, channels: 4, background: '#00000000' } }).composite(cells).webp({ quality: 92 }).toFile(path.join(out, 'flags.webp'));
  console.log(CC.length, 'flags');
})();
