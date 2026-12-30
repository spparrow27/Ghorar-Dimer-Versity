import { formatDateBn } from './constants';
import type { BillboardItem } from './types';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 5
): number {
  const words = text.split(/\s+/);
  let line = '';
  let drawn = 0;
  let curY = y;

  for (let i = 0; i < words.length; i += 1) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      drawn += 1;
      if (drawn >= maxLines) {
        ctx.fillText(`${line}...`, x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

export async function downloadWantedPosterPng(
  item: BillboardItem,
  caseNumberBn: string
): Promise<void> {
  const width = 1200;
  const height = 820;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Outer steel-blue board
  const steelGrad = ctx.createLinearGradient(0, 0, width, height);
  steelGrad.addColorStop(0, '#2C5675');
  steelGrad.addColorStop(1, '#183449');
  ctx.fillStyle = steelGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(148,163,184,0.65)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  // Corner bolts
  const bolts = [
    [32, 32],
    [width - 32, 32],
    [32, height - 32],
    [width - 32, height - 32],
  ];
  bolts.forEach(([bx, by]) => {
    const bg = ctx.createRadialGradient(bx - 3, by - 3, 2, bx, by, 12);
    bg.addColorStop(0, '#f8fafc');
    bg.addColorStop(1, '#475569');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // Aged parchment paper inside
  const px = 78;
  const py = 54;
  const pw = width - 156;
  const ph = height - 122;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.48)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  const paperGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
  paperGrad.addColorStop(0, '#F5EEDB');
  paperGrad.addColorStop(0.55, '#EADEC2');
  paperGrad.addColorStop(1, '#DDD0AB');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();

  // Subtle age stain dots
  ctx.fillStyle = 'rgba(155, 118, 46, 0.12)';
  [
    [160, 120, 70],
    [980, 150, 55],
    [930, 620, 90],
    [220, 640, 65],
  ].forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  // Title: ধরিয়ে দিন
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9B1C1C';
  ctx.font = '800 78px "Hind Siliguri", sans-serif';
  ctx.fillText('ধরিয়ে দিন', width / 2, py + 94);

  // Double black divider
  ctx.strokeStyle = '#1F2937';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(px + 60, py + 122);
  ctx.lineTo(px + pw - 60, py + 122);
  ctx.moveTo(px + 60, py + 186);
  ctx.lineTo(px + pw - 60, py + 186);
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = '700 30px "Hind Siliguri", sans-serif';
  ctx.fillText('যেখানেই পাবেন, এঁকে ধরিয়ে দিন', width / 2, py + 165);

  // Left: Height ruler ticks
  const rulerX = px + 68;
  const rulerTop = py + 232;
  const rulerHeight = 365;
  ctx.fillStyle = '#1F2937';
  for (let i = 0; i <= 16; i += 1) {
    const ty = rulerTop + (rulerHeight / 16) * i;
    const tw = i % 4 === 0 ? 34 : 18;
    ctx.fillRect(rulerX, ty, tw, 3);
  }

  // White Polaroid mugshot frame
  const fx = rulerX + 48;
  const fy = py + 225;
  const fw = 300;
  const fh = 380;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(fx, fy, fw, fh);
  ctx.restore();

  // Photo inside frame (grayscale)
  const photo = await loadImage(item.imageUrl);
  const ix = fx + 12;
  const iy = fy + 12;
  const iw = fw - 24;
  const ih = fh - 28;
  if (photo) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, iw, ih);
    ctx.clip();
    ctx.filter = 'grayscale(100%) contrast(125%)';
    const scale = Math.max(iw / photo.width, ih / photo.height);
    const dw = photo.width * scale;
    const dh = photo.height * scale;
    ctx.drawImage(photo, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = '#FACC15';
    ctx.font = '800 72px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.nickname.slice(0, 2), ix + iw / 2, iy + ih / 2);
  }

  // Inset dark nameplate on photo
  ctx.fillStyle = 'rgba(17, 24, 39, 0.86)';
  ctx.fillRect(ix + 10, iy + ih - 76, iw - 20, 66);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ix + 10, iy + ih - 76, iw - 20, 66);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Hind Siliguri", sans-serif';
  ctx.fillText(item.nickname.slice(0, 24), ix + iw / 2, iy + ih - 44);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 17px "Hind Siliguri", sans-serif';
  ctx.fillText(`মামলা নং ${caseNumberBn}`, ix + iw / 2, iy + ih - 20);

  // Tilted red পলাতক stamp
  ctx.save();
  ctx.translate(fx + fw - 12, fy + 24);
  ctx.rotate((14 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 5;
  ctx.fillRect(-84, -30, 168, 58);
  ctx.strokeRect(-84, -30, 168, 58);
  ctx.fillStyle = '#DC2626';
  ctx.textAlign = 'center';
  ctx.font = '800 34px "Hind Siliguri", sans-serif';
  ctx.fillText('পলাতক', 0, 10);
  ctx.restore();

  // Right column details
  const rx = fx + fw + 58;
  const maxRw = px + pw - rx - 52;
  ctx.textAlign = 'left';

  ctx.fillStyle = '#475569';
  ctx.font = '600 20px "Hind Siliguri", sans-serif';
  ctx.fillText(`শেষ শোনা গেছে বলতে · ${item.funnyTitle} (${item.department})`, rx, py + 266, maxRw);

  ctx.fillStyle = '#111827';
  ctx.font = '800 32px "Hind Siliguri", sans-serif';
  const nextY = wrapText(ctx, item.caption, rx, py + 322, maxRw, 48, 4);

  ctx.fillStyle = '#475569';
  ctx.font = '500 18px "Hind Siliguri", sans-serif';
  ctx.fillText(
    `তারিখ: ${formatDateBn(item.approvedAt || item.createdAt)} · তাকে ধরিয়ে দিতে সহায়তা করুন!`,
    rx,
    Math.max(nextY + 14, py + 492),
    maxRw
  );

  // Riveted metal nameplate
  const npY = Math.max(nextY + 42, py + 522);
  ctx.font = '700 24px "Hind Siliguri", sans-serif';
  const npW = Math.min(maxRw, Math.max(220, ctx.measureText(item.nickname).width + 72));
  const npGrad = ctx.createLinearGradient(rx, npY, rx, npY + 52);
  npGrad.addColorStop(0, '#DDD6C3');
  npGrad.addColorStop(1, '#BEB59C');
  ctx.fillStyle = npGrad;
  ctx.strokeStyle = '#9E947B';
  ctx.lineWidth = 2;
  ctx.fillRect(rx, npY, npW, 52);
  ctx.strokeRect(rx, npY, npW, 52);
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(rx + 18, npY + 26, 5, 0, Math.PI * 2);
  ctx.arc(rx + npW - 18, npY + 26, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.fillText(item.nickname.slice(0, 26), rx + npW / 2, npY + 34);

  // Bottom Police Line Tape
  ctx.save();
  ctx.translate(width / 2, height - 48);
  ctx.rotate((-1.2 * Math.PI) / 180);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-width, -20, width * 2, 40);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-width, -20);
  ctx.lineTo(width, -20);
  ctx.moveTo(-width, 20);
  ctx.lineTo(width, 20);
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.font = '800 18px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'পুলিশ লাইন প্রবেশ নিষেধ   POLICE LINE DO NOT CROSS   '.repeat(5),
    0,
    7
  );
  ctx.restore();

  // Trigger download
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) throw new Error('ডাউনলোড ফাইল তৈরি করা যায়নি।');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gdv-billboard-${item.nickname.replace(/[^\w\u0980-\u09FF]+/g, '-')}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
