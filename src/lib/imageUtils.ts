import { LIMITS } from './constants';

/**
 * Compresses a user-selected image file into a compact JPEG data URL
 * strictly under the Firestore blueprint imageUrl maxLength (160,000 chars).
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension = 640,
  targetMaxChars = 135000
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('শুধুমাত্র ছবির ফাইল (JPG, PNG, WebP) আপলোড করা যাবে।');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('ছবিটি পড়া যায়নি, আবার চেষ্টা করুন।'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('ছবিটি লোড করা যায়নি।'));
    el.src = rawDataUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  let width = Math.max(1, Math.round(img.width * scale));
  let height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ব্রাউজার ইমেজ প্রসেসিং সাপোর্ট করছে না।');
  }

  let quality = 0.78;
  let result = '';

  for (let attempt = 0; attempt < 6; attempt += 1) {
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    result = canvas.toDataURL('image/jpeg', quality);
    if (result.length <= targetMaxChars && result.length <= LIMITS.IMAGE_URL_MAX) {
      return result;
    }
    quality = Math.max(0.35, quality - 0.12);
    width = Math.max(240, Math.round(width * 0.82));
    height = Math.max(240, Math.round(height * 0.82));
  }

  if (result.length > LIMITS.IMAGE_URL_MAX) {
    throw new Error('ছবিটির সাইজ অনেক বড়, অনুগ্রহ করে ছোট একটি ছবি বেছে নিন।');
  }

  return result;
}
