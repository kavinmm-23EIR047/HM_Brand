import 'dotenv/config';
import prisma from '../src/shared/database/prisma';

const CONE_PRODUCTS = [
  {
    name: 'Glory',
    slug: 'glory-cone',
    sku: 'HM-CONE-GLORY-45',
    price: 145,
    mrp: 150,
    shortDescription: '45 Nos Jar · Aromatic Cones',
    description:
      'HM Brand Glory aromatic cones (45 pieces / 45 Nos) packaged in a clear plastic jar with a gold tamper-evident seal and green-and-gold label.\n\nCount: 45 Nos Jar\nSize: Height 1.8 inches\nBurning Time: 30+ minutes',
    displayOrder: 1,
  },
  {
    name: 'Javadu',
    slug: 'javadu-cone',
    sku: 'HM-CONE-JAVADU-40',
    price: 145,
    mrp: 150,
    shortDescription: '40 Nos Jar · Aromatic Cones',
    description:
      'HM Brand Javadu traditional aromatic cones (40 pieces / 40 Nos) packaged in a clear plastic jar with a gold tamper-evident seal and black-and-gold label.\n\nCount: 40 Nos Jar\nSize: Height 1.8 inches\nBurning Time: 30+ minutes',
    displayOrder: 2,
  },
  {
    name: 'Chandhan',
    slug: 'chandhan-cone',
    sku: 'HM-CONE-CHANDHAN-40',
    price: 145,
    mrp: 150,
    shortDescription: '40 Nos Jar · Aromatic Cones',
    description:
      'HM Brand Chandhan sandalwood-scented aromatic cones (40 pieces / 40 Nos) packaged in a clear plastic jar with a gold tamper-evident seal and brown-and-gold label.\n\nCount: 40 Nos Jar\nSize: Height 1.8 inches\nBurning Time: 30+ minutes',
    displayOrder: 3,
  },
  {
    name: 'Amora',
    slug: 'amora-cone',
    sku: 'HM-CONE-AMORA-45',
    price: 145,
    mrp: 150,
    shortDescription: '45 Nos Jar · Aromatic Cones',
    description:
      'HM Brand Amora aromatic cones (45 pieces / 45 Nos) packaged in a clear plastic jar with a gold tamper-evident seal and purple-and-gold label.\n\nCount: 45 Nos Jar\nSize: Height 1.8 inches\nBurning Time: 30+ minutes',
    displayOrder: 4,
  },
];

async function main() {
  const coneCat = await prisma.category.findUnique({ where: { slug: 'incense-cones' } });
  if (!coneCat) {
    throw new Error('Incense Cones category (slug: incense-cones) not found');
  }

  console.log(`Found Incense Cones Category: ID = ${coneCat.id}, Name = "${coneCat.name}"`);

  for (const item of CONE_PRODUCTS) {
    const existing = await prisma.product.findUnique({ where: { slug: item.slug } });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          name: item.name,
          sku: item.sku,
          description: item.description,
          shortDescription: item.shortDescription,
          price: item.price,
          mrp: item.mrp,
          stockQuantity: 100,
          subcategoryId: null,
          isActive: true,
          isFeatured: true,
          displayOrder: item.displayOrder,
          deletedAt: null,
        },
      });
      const rel = await prisma.productCategory.findFirst({
        where: { productId: existing.id, categoryId: coneCat.id },
      });
      if (!rel) {
        await prisma.productCategory.create({
          data: { productId: existing.id, categoryId: coneCat.id },
        });
      }
      console.log(`Updated existing product "${item.name}" (${existing.id})`);
    } else {
      const created = await prisma.product.create({
        data: {
          name: item.name,
          slug: item.slug,
          sku: item.sku,
          description: item.description,
          shortDescription: item.shortDescription,
          price: item.price,
          mrp: item.mrp,
          stockQuantity: 100,
          subcategoryId: null,
          isActive: true,
          isFeatured: true,
          displayOrder: item.displayOrder,
          categories: {
            create: [{ categoryId: coneCat.id }],
          },
        },
      });
      console.log(`Created "${created.name}" (${created.id})`);
    }
  }

  console.log('All 4 Incense Cones products have been saved successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
