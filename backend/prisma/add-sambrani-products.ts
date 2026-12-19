import 'dotenv/config';
import prisma from '../src/shared/database/prisma';

const SAMBARANI_PRODUCTS = [
  {
    name: 'Muligai Sambarani',
    slug: 'muligai-sambarani',
    sku: 'HM-SAMBARANI-MULIGAI-100G',
    price: 120,
    mrp: 125,
    shortDescription: '100g Resealable Kraft Pouch · Pure Resin',
    description:
      'HM Brand ("Discover the Divine Within") Muligai Sambarani in a resealable 100g kraft pouch with a clear viewing window. Weight: 100 gms. Manufactured by Jayam Associates (Made in India); recommended usage is 15–20 grams per use, produces dense smoke during use, and should be closed after use.',
    displayOrder: 1,
  },
  {
    name: 'DIY Cup Sambrani',
    slug: 'diy-cup-sambrani',
    sku: 'HM-SAMBARANI-DIY-CUP',
    price: 0,
    mrp: 0,
    shortDescription: '13 Cups · 3 Individual Fillings · Burning time: 40 minutes',
    description:
      'HM Brand ("Discover the Divine Within") India\'s 1st DIY Cup Sambrani with 3 fillings, packaged in a jar with 15 premium empty cups and 3 separate divine blends (including Karpoor Sambrani) in one bottle (www.hmagarbattis.com).',
    displayOrder: 2,
  },
  {
    name: 'Eagle Sambarani',
    slug: 'eagle-sambarani',
    sku: 'HM-SAMBARANI-EAGLE-100G',
    price: 120,
    mrp: 125,
    shortDescription: '100g Resealable Kraft Pouch · Pure Resin',
    description:
      'HM Brand ("Discover the Divine Within") Eagle Sambarani in a resealable 100g kraft pouch with a clear viewing window. Weight: 100 gms. Manufactured by Jayam Associates (Made in India); recommended usage is 15–20 grams per use, produces dense smoke during use, and should be closed after use.',
    displayOrder: 3,
  },
  {
    name: 'Karpoor Sambarani',
    slug: 'karpoor-sambarani',
    sku: 'HM-SAMBARANI-KARPOOR-100G',
    price: 120,
    mrp: 125,
    shortDescription: '100g Resealable Kraft Pouch · Pure Resin',
    description:
      'HM Brand ("Discover the Divine Within") Karpoor Sambarani in a resealable 100g kraft pouch with a clear viewing window. Weight: 100 gms. Manufactured by Jayam Associates (Made in India); recommended usage is 15–20 grams per use, produces dense smoke during use, and should be closed after use.',
    displayOrder: 4,
  },
  {
    name: 'Red Sambarani',
    slug: 'red-sambarani',
    sku: 'HM-SAMBARANI-RED-100G',
    price: 120,
    mrp: 125,
    shortDescription: '100g Resealable Kraft Pouch · Pure Resin',
    description:
      'HM Brand ("Discover the Divine Within") Red Sambarani in a resealable 100g kraft pouch with a clear viewing window. Weight: 100 gms. Manufactured by Jayam Associates (Made in India); recommended usage is 15–20 grams per use, produces dense smoke during use, and should be closed after use.',
    displayOrder: 5,
  },
  {
    name: 'Homa Powder',
    slug: 'homa-powder',
    sku: 'HM-SAMBARANI-HOMA-POWDER-100G',
    price: 125,
    mrp: 130,
    shortDescription: '100g Resealable Kraft Pouch · Pure Resin · Traditional Homam & Pooja Blend',
    description:
      'HM Brand Homa Powder (100g) traditional herbal blend suitable for daily pooja, homam, and prayers, packaged in a resealable kraft stand-up pouch with a clear viewing window. Weight: 100 gms.',
    displayOrder: 6,
  },
  {
    name: '666 Green Loban',
    slug: '666-green-loban',
    sku: 'HM-SAMBARANI-666-GREEN-LOBAN-100G',
    price: 120,
    mrp: 125,
    shortDescription: '100g Resealable Kraft Pouch · Pure Resin',
    description:
      'HM Brand ("Discover the Divine Within") 666 Green Loban in a resealable 100g kraft pouch with a clear viewing window. Weight: 100 gms. Manufactured by Jayam Associates (Made in India); recommended usage is 15–20 grams per use, produces dense smoke during use, and should be closed after use.',
    displayOrder: 7,
  },
];

async function main() {
  const sambraniCat = await prisma.category.findUnique({ where: { slug: 'sambrani-powder' } });
  if (!sambraniCat) {
    throw new Error('Sambrani Powder category (slug: sambrani-powder) not found');
  }

  console.log(`Found Sambrani Powder Category: ID = ${sambraniCat.id}, Name = "${sambraniCat.name}"`);

  for (const item of SAMBARANI_PRODUCTS) {
    const existing = await prisma.product.findUnique({ where: { slug: item.slug } });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          description: item.description,
          shortDescription: item.shortDescription,
          deletedAt: null,
        },
      });
      const rel = await prisma.productCategory.findFirst({
        where: { productId: existing.id, categoryId: sambraniCat.id },
      });
      if (!rel) {
        await prisma.productCategory.create({
          data: { productId: existing.id, categoryId: sambraniCat.id },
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
            create: [{ categoryId: sambraniCat.id }],
          },
        },
      });
      console.log(`Created "${created.name}" (${created.id})`);
    }
  }

  console.log(`All ${SAMBARANI_PRODUCTS.length} Sambrani Powder products have been saved successfully.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
