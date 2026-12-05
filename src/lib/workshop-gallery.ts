/**
 * Real photos of HM Brand activity: our stalls at fairs, melas and exhibitions.
 * Captions describe only what is actually in each photo.
 * The first photo is shown as the large feature tile in galleries.
 */
export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  place: string;
}

const dir = "/images/craftsmanship/featured";

export const PHOTO_TEAM: GalleryPhoto = {
  src: `${dir}/featured_09.webp`,
  alt: "HM Brand stall decorated with gold garlands and our team at the counter",
  caption: "Our team, ready to say vanakkam",
  place: "Festive exhibition",
};

export const PHOTO_DEALERSHIP: GalleryPhoto = {
  src: `${dir}/featured_01.webp`,
  alt: "HM Brand stall at an indoor trade fair with an 'Open for dealership' banner",
  caption: "Open for dealership",
  place: "Indoor trade fair",
};

export const PHOTO_STICKS: GalleryPhoto = {
  src: "/images/craftsmanship/optimized/craft_06_1C9jpkzz.webp",
  alt: "HM agarbatti sticks burning beside a Glory pack at an outdoor stall",
  caption: "Lit for visitors to smell",
  place: "Outdoor mela",
};

export const PHOTO_KHADI: GalleryPhoto = {
  src: `${dir}/featured_10.webp`,
  alt: "HM Brand stall at a Khadi India exhibition with 10-in-1 packs on the table",
  caption: "10-in-1 packs at the Khadi India expo",
  place: "Khadi India exhibition",
};

export const PHOTO_HELPING: GalleryPhoto = {
  src: `${dir}/featured_07.webp`,
  alt: "HM Brand team member arranging agarbatti and sambrani at the counter",
  caption: "Helping a visitor pick a fragrance",
  place: "Exhibition counter",
};

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  PHOTO_TEAM,
  PHOTO_KHADI,
  PHOTO_STICKS,
  PHOTO_DEALERSHIP,
  PHOTO_HELPING,
  {
    src: `${dir}/featured_03.webp`,
    alt: "A long table of HM agarbatti boxes at an outdoor stall under the trees",
    caption: "Every fragrance, lined up to smell",
    place: "Outdoor mela",
  },
  {
    src: `${dir}/featured_05.webp`,
    alt: "Lavender agarbatti and dhoop jars displayed on an HM Brand table",
    caption: "Lavender, loban and dhoop jars",
    place: "Exhibition table",
  },
  {
    src: `${dir}/featured_12.webp`,
    alt: "Outdoor HM Brand stall with a blue canopy and marigold garlands",
    caption: "Marigolds up, stall open",
    place: "Outdoor fair",
  },
  {
    src: `${dir}/featured_06.webp`,
    alt: "HM Brand dhoop jars and agarbatti packs on an outdoor display table",
    caption: "Italian Mehak dhoop on display",
    place: "Outdoor fair",
  },
  {
    src: `${dir}/featured_02.webp`,
    alt: "HM Brand outdoor stall with a team member standing beside the table",
    caption: "Meeting families face to face",
    place: "Outdoor mela",
  },
  {
    src: `${dir}/featured_04.webp`,
    alt: "HM Agarbattis stall under the trees with the full range of boxes on the table",
    caption: "A shady spot and the full range",
    place: "Outdoor mela",
  },
  {
    src: `${dir}/featured_08.webp`,
    alt: "Lavender and Glory agarbatti boxes stacked on an HM Brand exhibition table",
    caption: "Lavender and Glory, stacked high",
    place: "Exhibition table",
  },
  {
    src: `${dir}/featured_11.webp`,
    alt: "HM Brand stall at the Khadi India exhibition with packs and jars on display",
    caption: "A quiet moment at the Khadi expo",
    place: "Khadi India exhibition",
  },
];
