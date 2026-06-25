import { Product } from './types';

export const LOGO_URL = "/gurupadukam_logo.png";

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Organic Pasupu',
    nameTe: 'పసుపు (పచ్చ పసుపు)',
    price: 149,
    originalPrice: 199,
    category: 'powder',
    image: '/images/products/pasupu.png?v=2',
    description: 'Awaiting for FSSAI license, post which we will be back. Pure turmeric powder, hand-ground using traditional stone grinding.',
    stock: 0,
    badge: 'ORGANIC',
    isOrganic: true
  },
  {
    id: 'p2',
    name: 'Organic Kumkum (200g)',
    nameTe: 'కుంకుమ',
    price: 189,
    originalPrice: 220,
    category: 'powder',
    image: '/images/products/kumkum.png?v=2',
    description: 'This is purely made from turmeric sticks and Kumkum Stone grounded together, forming a natural kumkuma which is also good for the skin. 100% pure and best quality.',
    stock: 30,
    badge: 'NEW BATCH',
    isOrganic: true
  },
  {
    id: 'p3',
    name: 'Gandham (Chandanam)',
    nameTe: 'గంధం / చందనం',
    price: 249,
    originalPrice: 320,
    category: 'powder',
    image: '/images/products/gandham.png?v=2',
    description: 'Pure sandalwood paste & powder for deity abhishekam and tilak. Rich authentic fragrance.',
    stock: 15,
    badge: 'LIMITED'
  },
  {
    id: 'p4',
    name: 'Sacred Vibhuti',
    nameTe: 'విభూతి (భస్మం)',
    price: 99,
    originalPrice: 129,
    category: 'powder',
    image: '/images/products/vibhuti.png?v=2',
    description: 'Sacred vibhuti (holy ash) prepared by burning dried cow dung with specific herbs in a traditional homa fire.',
    stock: 100,
    isOrganic: true
  },
  {
    id: 'p5',
    name: 'Yagnopavitam',
    nameTe: 'యజ్ఞోపవీతం (జంధ్యాలు)',
    price: 199,
    originalPrice: 259,
    category: 'thread',
    image: '/images/products/yagnopavitam.png?v=2',
    description: 'Handspun cotton sacred thread (janeu) made the traditional way with 9 strands.',
    stock: 40
  },
  {
    id: 'p6',
    name: 'Complete Puja Combo Kit',
    nameTe: 'పూజా కిట్ (5-in-1)',
    price: 699,
    originalPrice: 825,
    category: 'combo',
    image: '/images/products/combo_kit.png?v=2',
    description: 'All 5 sacred products beautifully packed in a traditional gift box. Perfect for festivals.',
    stock: 20,
    badge: 'BEST VALUE'
  },
  {
    id: 'p7',
    name: 'Hand-Rolled Organic Agarbatti',
    nameTe: 'చేతితో చేసిన అగర్బత్తి',
    price: 99,
    originalPrice: 149,
    category: 'incense',
    image: '/images/products/agarbatti.png?v=2',
    description: 'Premium pure incense sticks hand-rolled by remote village artisans using natural gums and flower dust.',
    stock: 60,
    badge: 'COTTAGE CRAFT',
    isOrganic: true
  }
];

export const handleFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_SIZE = 800;
        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
          resolve(compressedBase64);
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.onerror = () => {
        resolve(e.target?.result as string);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};
