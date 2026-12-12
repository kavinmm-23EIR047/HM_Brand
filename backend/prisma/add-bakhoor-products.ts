import 'dotenv/config';
import prisma from '../src/shared/database/prisma';

const BAKHOOR_PRODUCTS = [
  {
    name: 'Golden Mystique',
    slug: 'golden-mystique',
    sku: 'HM-BAKHOOR-GOLDEN-MYSTIQUE-15G',
    price: 90,
    mrp: 95,
    shortDescription: '15g Premium Quality Jar · Aromatic Bakhoor Blend',
    description:
      'HM Brand Golden Mystique Premium Quality (15g) aromatic bakhoor blend packaged in a clear plastic jar with a gold tamper-evident seal and black-and-gold label. Weight: 15 gms.',
    displayOrder: 1,
  },
  {
    name: 'Modern Oudh',
    slug: 'modern-oudh',
    sku: 'HM-BAKHOOR-MODERN-OUDH-15G',
    price: 90,
    mrp: 95,
    shortDescription: '15g Premium Quality Jar · Aromatic Oudh Bakhoor Blend',
    description:
      'HM Brand Modern Oudh Premium Quality (15g) aromatic oudh bakhoor blend packaged in a clear plastic jar with a gold tamper-evident seal and black-and-gold label. Weight: 15 gms.',
    displayOrder: 2,
  },
  {
    name: 'Zaffron Bakhoor',
    slug: 'zaffron-bakhoor',
    sku: 'HM-BAKHOOR-ZAFFRON-10G',
    price: 90,
    mrp: 95,
    shortDescription: '10g Premium Quality Jar · Rich Saffron-Infused Bakhoor',
    description:
      'HM Brand Zaffron Bakhoor Premium Quality (10g) rich saffron-infused bakhoor blend packaged in a clear plastic jar with a gold tamper-evident seal and black-and-gold label. Weight: 10 gms.',
    displayOrder: 3,
  },
  {
    name: 'Persian Bakhoor',
    slug: 'persian-bakhoor',
    sku: 'HM-BAKHOOR-PERSIAN-15G',
    price: 90,
    mrp: 95,
    shortDescription: '15g Premium Quality Jar · Traditional Persian-Inspired Bakhoor',
    description:
      'HM Brand Persian Bakhoor Premium Quality (15g) traditional Persian-inspired aromatic bakhoor blend packaged in a clear plastic jar with a gold tamper-evident seal and black-and-gold label. Weight: 15 gms.',
    displayOrder: 4,
  },
];

async function main() {
  const bakhoorCat = await prisma.category.findUnique({ where: { slug: 'bakhoor-powder' } });
  if (!bakhoorCat) {
    throw new Error('Bakhoor powder category (slug: bakhoor-powder) not found');
  }

  console.log(`Found Bakhoor Category: ID = ${bakhoorCat.id}, Name = "${bakhoorCat.name}"`);

  for (const item of BAKHOOR_PRODUCTS) {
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
        where: { productId: existing.id, categoryId: bakhoorCat.id },
      });
      if (!rel) {
        await prisma.productCategory.create({
          data: { productId: existing.id, categoryId: bakhoorCat.id },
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
            create: [{ categoryId: bakhoorCat.id }],
          },
        },
      });
      console.log(`Created "${created.name}" (${created.id})`);
    }
  }

  console.log('All 4 Bakhoor Powder products have been saved successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
