export const CONTACT_PHONE_DISPLAY = "+91 63821 77441";
export const CONTACT_PHONE_TEL = "+916382177441";
export const CONTACT_WHATSAPP_DISPLAY = "+91 86828 05730";
export const CONTACT_WHATSAPP_NUMBER = "918682805730";
export const CONTACT_ADDRESS = "Peelamedu Main Rd, Sowri Palayam, Coimbatore, Tamil Nadu 641028, India";
export const CONTACT_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT_ADDRESS)}`;

export const CONTACT_WHATSAPP_COMMUNITY_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_COMMUNITY_URL ||
  `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello HM Brand! Please add me to your WhatsApp Community for festival offers, restocks & blessings."
  )}`;

export const GOOGLE_REVIEW_URL =
  "https://www.google.com/search?q=hm+brand+agarbattis+google+review&sca_esv=4efb54fcb85be407&sxsrf=AKL5yDiR4jlaDwXhry2ih80Z2xBrj1ZJdA%3A1797640382945&ei=vtAla8GgOZ3d4-EPoKqV4Qc&biw=1396&bih=663&oq=hm+brand+agarbattis+google+re&gs_lp=Egxnd3Mtd2l6LXNlcnAiHWhtIGJyYW5kIGFnYXJiYXR0aXMgZ29vZ2xlIHJlKgUIABigATIFECEYoAFI0zJQ9wVYyyNwAXgAkAEAmAHNAaABtQ2qAQUwLjkuMbgBAcgBAPgBAZgCC6ACjg7CAhEQLhiABBjHARivARiwAxiOBcICBxAAGB4YsAPCAg4QABiABBiKBRiGAxiwA8ICCBAAGO8FGLADwgILEAAYgAQYogQYsAPCAgYQABgWGB7CAgIQJsICCxAAGIAEGIoFGIYDwgIFEAAY7wXCAggQABiABBiiBJgDAIgGAZAGCpIHBTEuOS4xoAfXILIHBTAuOS4xuAeCDsIHBzAuMi44LjHIBzSACAE&sclient=gws-wiz-serp#lrd=0x3ba85943940a4a09:0x4047f1c565b08b5b,3,,,,";
