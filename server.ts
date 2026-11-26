import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  CartItem,
  DeliveryMode,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  UserAccount,
} from './src/types/bakery';
import {
  calculateOrderTotals,
  canTransitionOrderStatus,
  SOPACHUY_DELIVERY_REGIONS,
  validateCheckoutInput,
} from './src/lib/bakery';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'dulce_tentacion_db.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredUser extends UserAccount {
  passwordHash: string;
}

interface DatabaseSchema {
  products: Product[];
  orders: Order[];
  users: StoredUser[];
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signToken(payload: { id: string; role: 'customer' | 'admin'; email: string }): string {
  const data = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(
  token: string
): { id: string; role: 'customer' | 'admin'; email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createInitialSeed(): DatabaseSchema {
  const products: Product[] = [
    {
      id: 'pie-limon-casa',
      slug: 'pie-de-limon-artesanal',
      name: 'Pie de Limón de la Casa',
      category: 'Cítricos',
      priceBs: 85,
      slicePriceBs: 15,
      stock: 14,
      featured: true,
      isStarSpecialty: true,
      image: '/src/assets/images/pie_limon_hero_1795715040350.jpg',
      shortDesc:
        'Nuestra especialidad estrella: crema cítrica de limón sutil fresco, masa sablée crocante y merengue suizo flameado al soplete.',
      description:
        'Elaborado cada mañana en nuestro taller de Sopachuy con limones frescos de los valles chuquisaqueños, mantequilla pura, leche condensada artesanal y coronado con picos altos de merengue suizo tostado lentamente.',
      ingredients: [
        'Jugo y ralladura de limón sutil fresco',
        'Masa quebrada de mantequilla artesanal',
        'Merengue suizo flameado al soplete',
        'Yemas de huevo criollo y leche condensada',
      ],
      prepTimeHours: 3,
      servings: '8 a 10 porciones',
      active: true,
    },
    {
      id: 'pie-maracuya-real',
      slug: 'pie-de-maracuya',
      name: 'Pie de Maracuyá Tropical',
      category: 'Cítricos',
      priceBs: 90,
      slicePriceBs: 16,
      stock: 9,
      featured: true,
      image: '/src/assets/images/pie_maracuya_1795715040591.jpg',
      shortDesc:
        'Mousse aterciopelado de maracuyá natural con reducción brillante de semillas frescas sobre corteza dorada.',
      description:
        'Equilibrio vibrante entre acidez frutal y dulzor delicado. Preparado con pulpa 100% natural de maracuyá seleccionada y horneado en base crocante de galleta de vainilla.',
      ingredients: [
        'Pulpa natural de maracuyá con semillas',
        'Crema de leche batida artesanal',
        'Base crocante de mantequilla y vainilla',
        'Glaseado cítrico de reducción lenta',
      ],
      prepTimeHours: 4,
      servings: '8 a 10 porciones',
      active: true,
    },
    {
      id: 'pie-chocolate-nuez',
      slug: 'pie-chocolate-y-nuez',
      name: 'Pie de Chocolate & Nueces',
      category: 'Chocolate & Nuez',
      priceBs: 105,
      slicePriceBs: 18,
      stock: 7,
      featured: true,
      image: '/src/assets/images/pie_chocolate_nuez_1795715040474.jpg',
      shortDesc:
        'Ganache intenso de cacao boliviano al 70%, masa oscura de chocolate y nueces caramelizadas con flor de sal.',
      description:
        'Inspirado en el cacao amazónico de alta pureza. Su relleno fundente de ganache tibio se combina con nueces tostadas y un toque sutil de sal marina para resaltar cada nota.',
      ingredients: [
        'Cacao boliviano 70% de pureza',
        'Nueces caramelizadas tostadas',
        'Masa sablée de cacao alcalino',
        'Crema espesa y escamas de sal marina',
      ],
      prepTimeHours: 4,
      servings: '8 a 10 porciones',
      active: true,
    },
    {
      id: 'pie-frutilla-crema',
      slug: 'pie-de-frutillas-frescas',
      name: 'Pie de Frutillas & Crema',
      category: 'Frutas',
      priceBs: 95,
      slicePriceBs: 17,
      stock: 11,
      featured: true,
      image: '/src/assets/images/pie_frutilla_crema_1795715041122.jpg',
      shortDesc:
        'Frutillas frescas seleccionadas dispuestas sobre crema pastelera de vainilla en vaina y masa horneada al punto.',
      description:
        'Fresco, ligero y visualmente irresistible. Cada pie se arma el mismo día de entrega con frutillas cosechadas en su punto óptimo de madurez y brillo natural.',
      ingredients: [
        'Frutillas frescas seleccionadas',
        'Crema pastelera con vainilla natural',
        'Masa quebrada horneada al vacío',
        'Néctar ligero de frutos rojos',
      ],
      prepTimeHours: 3,
      servings: '8 a 10 porciones',
      active: true,
    },
    {
      id: 'pie-manzana-canela',
      slug: 'pie-de-manzana-canela',
      name: 'Pie Clásico de Manzana & Canela',
      category: 'Frutas',
      priceBs: 88,
      slicePriceBs: 15,
      stock: 8,
      featured: true,
      image: '/src/assets/images/pie_manzana_canela_1795715042790.jpg',
      shortDesc:
        'Enrejado dorado horneado con manzanas caramelizadas en mantequilla, canela en rama y azúcar rubia.',
      description:
        'Receta tradicional de horno lento con aroma cálido a especias. Manzanas laminadas a mano y cocidas en su propio jugo antes de sellarse bajo un enrejado hojaldrado.',
      ingredients: [
        'Manzanas verdes y rojas laminadas',
        'Canela en rama y nuez moscada',
        'Enrejado artesanal de masa hojaldrada',
        'Mantequilla dorada y azúcar morena',
      ],
      prepTimeHours: 3,
      servings: '8 a 10 porciones',
      active: true,
    },
    {
      id: 'pie-tartaleta-limon-italiano',
      slug: 'tartaleta-limon-merengue-italiano',
      name: 'Tartaleta de Limón & Yuzu',
      category: 'Cítricos',
      priceBs: 92,
      slicePriceBs: 16,
      stock: 10,
      featured: false,
      image: '/src/assets/images/pie_limon_hero_1795715040350.jpg',
      shortDesc:
        'Base crujiente de almendra tostada con curd sedoso de limón amarillo y merengue italiano brillante.',
      description:
        'Versión refinada de nuestra receta insignia con harina de almendras en la masa sablée, ralladura doble de cítricos y merengue italiano sedoso.',
      ingredients: [
        'Harina de almendras tostadas',
        'Curd doble de limón amarillo y sutil',
        'Merengue italiano en almíbar',
        'Mantequilla clarificada artesanal',
      ],
      prepTimeHours: 3,
      servings: '8 porciones',
      active: true,
    },
    {
      id: 'pie-cacao-cafe-monte',
      slug: 'pie-cacao-amazonico-cafe',
      name: 'Pie de Cacao & Café de Monte',
      category: 'Chocolate & Nuez',
      priceBs: 110,
      slicePriceBs: 19,
      stock: 6,
      featured: false,
      image: '/src/assets/images/pie_chocolate_nuez_1795715040474.jpg',
      shortDesc:
        'Tarta cremosa de chocolate oscuro infusionado con espresso de altura y crocante de avellanas.',
      description:
        'Ganache aterciopelado con notas tostadas de café boliviano de los Yungas, nibs de cacao crujientes y cobertura brillante espejo.',
      ingredients: [
        'Cacao oscuro boliviano al 72%',
        'Infusión de café tostado de altura',
        'Nibs de cacao y nueces criollas',
        'Masa sablée de mantequilla y cacao',
      ],
      prepTimeHours: 4,
      servings: '8 a 10 porciones',
      active: true,
    },
    {
      id: 'pie-durazno-almendra',
      slug: 'pie-durazno-criollo-almendras',
      name: 'Pie de Durazno Criollo & Almendras',
      category: 'Frutas',
      priceBs: 94,
      slicePriceBs: 16,
      stock: 9,
      featured: false,
      image: '/src/assets/images/pie_manzana_canela_1795715042790.jpg',
      shortDesc:
        'Duraznos maduros de los valles chuquisaqueños horneados con frangipane de almendra y crumble dorado.',
      description:
        'Fruta de temporada confitada suavemente con vainilla y miel de caña sobre crema de almendras horneada hasta dorar.',
      ingredients: [
        'Duraznos frescos de valle',
        'Crema frangipane de almendra',
        'Crumble crocante de mantequilla',
        'Toque de miel artesanal y vainilla',
      ],
      prepTimeHours: 3,
      servings: '8 a 10 porciones',
      active: true,
    },
    {
      id: 'cheesecake-frutos-rojos',
      slug: 'cheesecake-horneado-frutos-rojos',
      name: 'Cheesecake de Frutos Rojos',
      category: 'Especiales & Queso',
      priceBs: 115,
      slicePriceBs: 20,
      stock: 8,
      featured: true,
      image: '/src/assets/images/pie_frutilla_crema_1795715041122.jpg',
      shortDesc:
        'Tarta cremosa horneada a baja temperatura con queso crema fresco y compota artesanal de moras y frutillas.',
      description:
        'Textura sedosa y firme sobre base especiada de galleta, coronada con reducción natural de frutillas, arándanos y frambuesas frescas.',
      ingredients: [
        'Queso crema batido artesanal',
        'Compota tibia de moras y frutillas',
        'Base crocante de galleta de vainilla',
        'Crema ácida natural y ralladura de naranja',
      ],
      prepTimeHours: 5,
      servings: '10 porciones',
      active: true,
    },
    {
      id: 'cheesecake-maracuya-miel',
      slug: 'cheesecake-maracuya-miel',
      name: 'Cheesecake de Maracuyá & Miel',
      category: 'Especiales & Queso',
      priceBs: 112,
      slicePriceBs: 19,
      stock: 7,
      featured: false,
      image: '/src/assets/images/pie_maracuya_1795715040591.jpg',
      shortDesc:
        'Cheesecake cremoso endulzado con miel de abeja local y cubierto con espejo dorado de maracuyá.',
      description:
        'Combinación luminosa de queso suave, miel de flores chuquisaqueñas y salsa fresca de maracuyá con semillas crocantes.',
      ingredients: [
        'Queso crema fresco',
        'Miel pura de flores de valle',
        'Reducción natural de maracuyá',
        'Corteza dorada de mantequilla',
      ],
      prepTimeHours: 5,
      servings: '10 porciones',
      active: true,
    },
    {
      id: 'porcion-degustacion-limon',
      slug: 'caja-degustacion-porciones',
      name: 'Caja Degustación 4 Porciones',
      category: 'Porciones',
      priceBs: 62,
      slicePriceBs: 16,
      stock: 16,
      featured: false,
      image: '/assets/aistudio/image_1a1dba57.png',
      shortDesc:
        'Selección lista para llevar con 2 porciones de Pie de Limón, 1 de Maracuyá y 1 de Chocolate & Nuez.',
      description:
        'Ideal para compartir en familia o reuniones en Sopachuy. Empacada en caja térmica protectora para conservar el merengue firme y la corteza crocante.',
      ingredients: [
        '2x Porción Pie de Limón de la Casa',
        '1x Porción Pie de Maracuyá',
        '1x Porción Pie de Chocolate & Nuez',
      ],
      prepTimeHours: 1,
      servings: '4 porciones generosas',
      active: true,
    },
    {
      id: 'pack-vitrina-celebracion',
      slug: 'pack-vitrina-celebracion-8-mini-pays',
      name: 'Pack Vitrina Celebración (8 Mini Pays)',
      category: 'Porciones',
      priceBs: 128,
      slicePriceBs: 18,
      stock: 6,
      featured: true,
      image: '/assets/aistudio/image_1a1dba57.png',
      shortDesc:
        'Bandeja surtida directo de nuestra vitrina artesanal con 8 mini tartaletas de limón, cacao, frutilla y maracuyá.',
      description:
        'Preparada bajo pedido para eventos, cumpleaños y mesas dulces en Sopachuy. Incluye tarjeta personalizada y presentación de regalo.',
      ingredients: [
        '2x Mini Pie de Limón flameado',
        '2x Mini Pie de Chocolate & Nuez',
        '2x Mini Pie de Frutillas & Crema',
        '2x Mini Cheesecake de Maracuyá',
      ],
      prepTimeHours: 3,
      servings: '8 mini pays individuales',
      active: true,
    },
  ];

  const users: StoredUser[] = [
    {
      id: 'usr-admin-1',
      name: 'Administrador Dulce Tentación',
      email: 'admin@dulcetentacion.bo',
      phone: '72800100',
      role: 'admin',
      passwordHash: hashPassword('DulceAdmin2026!'),
    },
    {
      id: 'usr-cust-1',
      name: 'Lucía Fernández',
      email: 'cliente@sopachuy.bo',
      phone: '72819450',
      role: 'customer',
      passwordHash: hashPassword('Cliente2026!'),
    },
  ];

  const orders: Order[] = [
    {
      id: 'ord-seed-1',
      orderCode: 'DT-2026-1001',
      customerName: 'Lucía Fernández',
      customerPhone: '72819450',
      customerEmail: 'cliente@sopachuy.bo',
      deliveryMode: 'delivery',
      address: 'Calle Bolívar #18, Zona Central, Sopachuy',
      scheduledDate: '2026-11-27',
      scheduledTime: '16:00',
      paymentMethod: 'Efectivo contra entrega',
      dedicationNote: 'Feliz cumpleaños mamá',
      items: [
        {
          productId: 'pie-limon-casa',
          name: 'Pie de Limón de la Casa',
          variant: 'Entero',
          unitPriceBs: 85,
          quantity: 1,
          subtotalBs: 85,
        },
      ],
      subtotalBs: 85,
      deliveryFeeBs: 10,
      totalBs: 95,
      status: 'En Horno',
      createdAt: '2026-11-26T14:15:00.000Z',
      userId: 'usr-cust-1',
    },
    {
      id: 'ord-seed-2',
      orderCode: 'DT-2026-1002',
      customerName: 'Carlos Aramayo',
      customerPhone: '71145620',
      deliveryMode: 'pickup',
      address: 'Recojo en Taller Dulce Tentación (Plaza 25 de Mayo)',
      scheduledDate: '2026-11-27',
      scheduledTime: '11:30',
      paymentMethod: 'Transferencia QR',
      items: [
        {
          productId: 'pie-chocolate-nuez',
          name: 'Pie de Chocolate & Nueces',
          variant: 'Entero',
          unitPriceBs: 105,
          quantity: 1,
          subtotalBs: 105,
        },
        {
          productId: 'pie-limon-casa',
          name: 'Pie de Limón de la Casa',
          variant: 'Porción',
          unitPriceBs: 15,
          quantity: 2,
          subtotalBs: 30,
        },
      ],
      subtotalBs: 135,
      deliveryFeeBs: 0,
      totalBs: 135,
      status: 'Listo',
      createdAt: '2026-11-26T12:40:00.000Z',
    },
  ];

  return { products, orders, users };
}

function readDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    const seed = createInitialSeed();
    let changed = false;
    for (const sp of seed.products) {
      const existing = parsed.products.find((p) => p.id === sp.id);
      if (!existing) {
        parsed.products.push(sp);
        changed = true;
      } else if (existing.id === 'porcion-degustacion-limon' && existing.image !== sp.image) {
        existing.image = sp.image;
        changed = true;
      }
    }
    if (changed) {
      writeDb(parsed);
    }
    return parsed;
  } catch {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

function writeDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

interface AuthedRequest extends Request {
  authUser?: { id: string; role: 'customer' | 'admin'; email: string };
}

function extractAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const decoded = verifyToken(header.slice(7).trim());
    if (decoded) {
      req.authUser = decoded;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser) {
    res.status(401).json({ error: 'Debes iniciar sesión para continuar.' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser) {
    res.status(401).json({ error: 'Autenticación requerida.' });
    return;
  }
  if (req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Acceso restringido solo a administradores.' });
    return;
  }
  next();
}

function sanitizeText(val: unknown, maxLen = 200): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

async function startServer() {
  // Ensure DB is initialized at boot
  readDb();

  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(extractAuth);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'dulce-tentacion-api' });
  });

  // --- Auth Endpoints ---
  app.post('/api/auth/register', (req, res) => {
    const name = sanitizeText(req.body?.name, 80);
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 20);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 3 || !email.includes('@') || password.length < 6) {
      res.status(400).json({
        error: 'Verifica tu nombre, correo válido y contraseña (mínimo 6 caracteres).',
      });
      return;
    }

    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' });
      return;
    }

    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone: phone || '70000000',
      role: 'customer',
      passwordHash: hashPassword(password),
    };
    db.users.push(newUser);
    writeDb(db);

    const token = signToken({ id: newUser.id, role: newUser.role, email: newUser.email });
    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Credenciales incorrectas.' });
      return;
    }

    const token = signToken({ id: user.id, role: user.role, email: user.email });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const db = readDb();
    const user = db.users.find((u) => u.id === req.authUser?.id);
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    });
  });

  // --- Products Catalog & Admin CRUD ---
  app.get('/api/products', (req: AuthedRequest, res) => {
    const db = readDb();
    const includeAll = req.query.all === '1' && req.authUser?.role === 'admin';
    const list = includeAll ? db.products : db.products.filter((p) => p.active);
    res.json(list);
  });

  app.post('/api/products', requireAdmin, (req, res) => {
    const name = sanitizeText(req.body?.name, 90);
    const category = sanitizeText(req.body?.category, 40) as ProductCategory;
    const priceBs = Number(req.body?.priceBs);
    const slicePriceBs = Number(req.body?.slicePriceBs) || Math.round(priceBs / 5);
    const stock = Math.max(0, Math.floor(Number(req.body?.stock) || 0));
    const shortDesc = sanitizeText(req.body?.shortDesc, 220);
    const description = sanitizeText(req.body?.description, 500) || shortDesc;
    const servings = sanitizeText(req.body?.servings, 50) || '8 a 10 porciones';
    const image =
      sanitizeText(req.body?.image, 260) ||
      '/src/assets/images/pie_limon_hero_1795715040350.jpg';
    const ingredients: string[] = Array.isArray(req.body?.ingredients)
      ? req.body.ingredients.map((i: unknown) => sanitizeText(i, 80)).filter(Boolean)
      : ['Ingredientes frescos de Sopachuy', 'Masa artesanal de mantequilla'];

    const validCategories: ProductCategory[] = [
      'Cítricos',
      'Frutas',
      'Chocolate & Nuez',
      'Especiales & Queso',
      'Porciones',
    ];
    if (!name || !validCategories.includes(category) || !Number.isFinite(priceBs) || priceBs <= 0) {
      res.status(400).json({ error: 'Datos inválidos para crear el producto.' });
      return;
    }

    const db = readDb();
    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString(36).slice(-4)}`;
    const product: Product = {
      id: `pie-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      name,
      category,
      priceBs,
      slicePriceBs,
      stock,
      featured: Boolean(req.body?.featured),
      isStarSpecialty: Boolean(req.body?.isStarSpecialty),
      image,
      shortDesc: shortDesc || `Especialidad artesanal: ${name}`,
      description,
      ingredients,
      prepTimeHours: Math.max(1, Math.floor(Number(req.body?.prepTimeHours) || 3)),
      servings,
      active: req.body?.active !== false,
    };

    db.products.push(product);
    writeDb(db);
    res.status(201).json(product);
  });

  app.patch('/api/products/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Producto no encontrado.' });
      return;
    }

    const current = db.products[idx];
    const updated: Product = {
      ...current,
      name: req.body?.name !== undefined ? sanitizeText(req.body.name, 90) || current.name : current.name,
      category: req.body?.category ?? current.category,
      priceBs:
        req.body?.priceBs !== undefined && Number(req.body.priceBs) > 0
          ? Number(req.body.priceBs)
          : current.priceBs,
      slicePriceBs:
        req.body?.slicePriceBs !== undefined && Number(req.body.slicePriceBs) > 0
          ? Number(req.body.slicePriceBs)
          : current.slicePriceBs,
      stock:
        req.body?.stock !== undefined && Number(req.body.stock) >= 0
          ? Math.floor(Number(req.body.stock))
          : current.stock,
      shortDesc:
        req.body?.shortDesc !== undefined
          ? sanitizeText(req.body.shortDesc, 220) || current.shortDesc
          : current.shortDesc,
      active: req.body?.active !== undefined ? Boolean(req.body.active) : current.active,
      featured: req.body?.featured !== undefined ? Boolean(req.body.featured) : current.featured,
    };

    db.products[idx] = updated;
    writeDb(db);
    res.json(updated);
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const exists = db.products.some((p) => p.id === req.params.id);
    if (!exists) {
      res.status(404).json({ error: 'Producto no encontrado.' });
      return;
    }
    db.products = db.products.filter((p) => p.id !== req.params.id);
    writeDb(db);
    res.json({ deleted: true, id: req.params.id });
  });

  // --- Orders Endpoints ---
  app.post('/api/orders', (req: AuthedRequest, res) => {
    const customerName = sanitizeText(req.body?.customerName, 90);
    const customerPhone = sanitizeText(req.body?.customerPhone, 24);
    const customerEmail = sanitizeText(req.body?.customerEmail, 120);
    const deliveryMode: DeliveryMode =
      req.body?.deliveryMode === 'pickup' ? 'pickup' : 'delivery';
    const address =
      deliveryMode === 'pickup'
        ? 'Recojo en Taller Dulce Tentación (Plaza 25 de Mayo, Sopachuy)'
        : sanitizeText(req.body?.address, 180);
    const scheduledDate = sanitizeText(req.body?.scheduledDate, 30);
    const scheduledTime = sanitizeText(req.body?.scheduledTime, 20) || '15:00';
    const paymentMethod: PaymentMethod =
      req.body?.paymentMethod === 'Transferencia QR'
        ? 'Transferencia QR'
        : 'Efectivo contra entrega';
    const dedicationNote = sanitizeText(req.body?.dedicationNote, 180);
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    const validationErrors = validateCheckoutInput({
      customerName,
      customerPhone,
      deliveryMode,
      address,
      scheduledDate,
      itemsCount: rawItems.length,
    });
    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({
        error: Object.values(validationErrors)[0],
        validationErrors,
      });
      return;
    }

    const db = readDb();
    const verifiedCartItems: CartItem[] = [];

    for (const item of rawItems) {
      const product = db.products.find((p) => p.id === item.productId && p.active);
      if (!product) {
        res.status(400).json({ error: 'Uno de los productos seleccionados ya no está disponible.' });
        return;
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      const variant: 'Entero' | 'Porción' =
        item.variant === 'Porción' ? 'Porción' : 'Entero';
      if (product.stock < qty) {
        res.status(409).json({
          error: `Stock insuficiente para ${product.name}. Disponibles: ${product.stock}.`,
        });
        return;
      }
      const unitPriceBs = variant === 'Porción' ? product.slicePriceBs : product.priceBs;
      verifiedCartItems.push({
        productId: product.id,
        name: product.name,
        variant,
        unitPriceBs,
        quantity: qty,
        image: product.image,
      });
    }

    // Decrement stock
    for (const ci of verifiedCartItems) {
      const pIdx = db.products.findIndex((p) => p.id === ci.productId);
      if (pIdx !== -1) {
        db.products[pIdx].stock = Math.max(0, db.products[pIdx].stock - ci.quantity);
      }
    }

    const regionId = sanitizeText(req.body?.regionId, 50);
    const matchedRegion = SOPACHUY_DELIVERY_REGIONS.find((r) => r.id === regionId);
    const totals = calculateOrderTotals(
      verifiedCartItems,
      deliveryMode,
      matchedRegion?.feeBs
    );
    const nextNum = 1001 + db.orders.length;
    const orderCode = `DT-2026-${nextNum}`;

    const newOrder: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderCode,
      customerName,
      customerPhone,
      customerEmail: customerEmail || req.authUser?.email,
      deliveryMode,
      address,
      scheduledDate,
      scheduledTime,
      paymentMethod,
      dedicationNote: dedicationNote || undefined,
      items: verifiedCartItems.map((ci) => ({
        productId: ci.productId,
        name: ci.name,
        variant: ci.variant,
        unitPriceBs: ci.unitPriceBs,
        quantity: ci.quantity,
        subtotalBs: ci.unitPriceBs * ci.quantity,
      })),
      subtotalBs: totals.subtotalBs,
      deliveryFeeBs: totals.deliveryFeeBs,
      totalBs: totals.totalBs,
      status: 'Pendiente',
      createdAt: new Date().toISOString(),
      userId: req.authUser?.id,
    };

    db.orders.unshift(newOrder);
    writeDb(db);
    res.status(201).json(newOrder);
  });

  app.get('/api/orders/track', (req, res) => {
    const code = sanitizeText(req.query.code, 40).toUpperCase();
    const phone = sanitizeText(req.query.phone, 24).replace(/\D/g, '');
    if (!code && !phone) {
      res.status(400).json({ error: 'Ingresa un código de pedido o número de celular.' });
      return;
    }

    const db = readDb();
    const matched = db.orders.filter((o) => {
      if (code && o.orderCode.toUpperCase() === code) return true;
      if (phone && o.customerPhone.replace(/\D/g, '') === phone) return true;
      return false;
    });
    res.json(matched);
  });

  app.get('/api/orders/mine', requireAuth, (req: AuthedRequest, res) => {
    const db = readDb();
    const mine = db.orders.filter(
      (o) =>
        o.userId === req.authUser?.id ||
        (o.customerEmail &&
          o.customerEmail.toLowerCase() === req.authUser?.email.toLowerCase())
    );
    res.json(mine);
  });

  app.get('/api/orders', requireAdmin, (_req, res) => {
    const db = readDb();
    res.json(db.orders);
  });

  app.patch('/api/orders/:id/status', requireAdmin, (req, res) => {
    const status = sanitizeText(req.body?.status, 30) as OrderStatus;
    const validStatuses: OrderStatus[] = [
      'Pendiente',
      'En Horno',
      'Listo',
      'Entregado',
      'Cancelado',
    ];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Estado de pedido inválido.' });
      return;
    }

    const db = readDb();
    const idx = db.orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Pedido no encontrado.' });
      return;
    }
    if (!canTransitionOrderStatus(db.orders[idx].status, status)) {
      res.status(409).json({
        error: `No se puede cambiar un pedido ${db.orders[idx].status} a ${status}.`,
      });
      return;
    }

    db.orders[idx].status = status;
    writeDb(db);
    res.json(db.orders[idx]);
  });

  // Vite middleware in dev, static serving in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Dulce Tentación server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
