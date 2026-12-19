/**
 * Real photos of HM Brand activity: our stalls at fairs, melas and exhibitions.
 * Captions describe only what is actually in each photo.
 * The first photo is shown as the large feature tile in galleries.
 *
 * Source: the client's "ALL stall photos" Drive folder. Every photo here is unique
 * (near-duplicate shots are left out) and none of them repeat the About page photos.
 * Camera originals are stored at 4K (3840px); WhatsApp copies at their full 1600px.
 */
export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  place: string;
}

const dir = "/images/workshop";

export const PHOTO_DEALERSHIP: GalleryPhoto = {
  src: `${dir}/dealership.webp`,
  alt: "HM Brand stall at an indoor trade fair with an 'Open for dealership' banner",
  caption: "Open for dealership",
  place: "Indoor trade fair",
};

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    src: `${dir}/busy-stall.webp`,
    alt: "A crowd of visitors gathered around the HM Brand stall at an indoor expo",
    caption: "A full house at our stall",
    place: "Indoor expo",
  },
  {
    src: `${dir}/team-counter.webp`,
    alt: "HM Brand team standing behind the counter of the decorated stall",
    caption: "Our team, ready with a smile",
    place: "Indoor expo",
  },
  {
    src: `${dir}/mother-daughter.webp`,
    alt: "HM Brand team member talking two visitors through a fragrance",
    caption: "Helping two visitors pick a fragrance",
    place: "Indoor expo",
  },
  {
    src: `${dir}/family-jars.webp`,
    alt: "HM Brand team member pointing out products on the table to a family",
    caption: "Walking a family through the range",
    place: "Indoor expo",
  },
  {
    src: `${dir}/night-family.webp`,
    alt: "HM Brand team showing packs to a family at an evening street stall",
    caption: "Evening chats with families",
    place: "Street stall",
  },
  {
    src: `${dir}/car-boot-stall.webp`,
    alt: "HM Brand pop-up stall set up in a car boot with marigolds and lights",
    caption: "Our marigold car-boot stall",
    place: "Evening pop-up",
  },
  {
    src: `${dir}/browsing.webp`,
    alt: "Visitors looking through HM Brand packs at the stall",
    caption: "Taking a closer look",
    place: "Indoor expo",
  },
  {
    src: `${dir}/khadi-expo.webp`,
    alt: "HM Brand stall at a Khadi India exhibition with packs on the table",
    caption: "At the Khadi India exhibition",
    place: "Khadi India exhibition",
  },
  {
    src: `${dir}/stall-lights.webp`,
    alt: "HM Brand stall lit up with fairy lights and the full range on display",
    caption: "Fairy lights on, stall open",
    place: "Indoor expo",
  },
  {
    src: `${dir}/pooja-decor-stall.webp`,
    alt: "HM Brand stall decorated with flowers and lamps",
    caption: "Flowers, lamps and our full range",
    place: "Exhibition",
  },
  {
    src: `${dir}/customers-buying.webp`,
    alt: "Customers choosing HM Brand products at the stall table",
    caption: "Picking favourites to take home",
    place: "Indoor expo",
  },
  {
    src: `${dir}/on-the-shelf.webp`,
    alt: "A hand holding an HM Brand pack in front of a supermarket shelf",
    caption: "Find us on store shelves",
    place: "Supermarket",
  },
  {
    src: `${dir}/outdoor-mela.webp`,
    alt: "HM Agarbattis stall under the trees with a team member beside the table",
    caption: "A shady spot at the outdoor mela",
    place: "Outdoor mela",
  },
];
