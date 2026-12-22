import type { CSSProperties } from "react";
import Image from "next/image";

/**
 * The designer's real "HM BRAND / Discover the Divine Within" lettering
 * (La Luxes Serif + Catchy Mager, cut out of the logo artwork), used as a
 * stencil so its colours follow the site theme instead of the logo's gold.
 *
 * Positions are percentages of the original 1027×234 artwork so the two
 * lines keep the logo's exact spacing at any width.
 */
type BrandWordmarkProps = {
  /** Width utility classes, e.g. "w-[120px] sm:w-[160px]". */
  className?: string;
  /** Colour of "HM". */
  hmColor?: string;
  /** Colour of "BRAND". */
  brandColor?: string;
  /** Colour of the tagline. */
  taglineColor?: string;
};

const mask = (src: string): CSSProperties => ({
  WebkitMaskImage: `url(${src})`,
  maskImage: `url(${src})`,
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
});

// "HM" ends at ~33% of the title line, before the space and "BRAND".
const HM_SPLIT = "33%";

export function BrandWordmark({
  className = "",
  hmColor = "var(--brand-heading)",
  brandColor = "var(--brand-primary)",
  taglineColor = "var(--brand-primary)",
}: BrandWordmarkProps) {
  return (
    <span
      role="img"
      aria-label="HM Brand – Discover the Divine Within"
      className={`relative block aspect-[1027/234] shrink-0 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute"
        style={{
          left: "0.39%",
          top: "1.71%",
          width: "99.22%",
          height: "60.26%",
          background: `linear-gradient(to right, ${hmColor} ${HM_SPLIT}, ${brandColor} ${HM_SPLIT})`,
          ...mask("/images/hm-wordmark-title.png"),
        }}
      />
      <span
        aria-hidden="true"
        className="absolute"
        style={{
          left: "3.41%",
          top: "73.08%",
          width: "93.28%",
          height: "25.21%",
          background: taglineColor,
          ...mask("/images/hm-wordmark-tagline.png"),
        }}
      />
    </span>
  );
}

type BrandLockupProps = {
  /** Use the light mascot and dark wordmark on light surfaces, or the dark mascot and light wordmark on dark surfaces. */
  tone?: "light" | "dark";
  /** Use the smaller lockup used inside the mobile navigation drawer. */
  compact?: boolean;
  className?: string;
};

/**
 * The complete HM Brand lockup. Keeping the mascot and wordmark sizing here
 * prevents the header and footer from drifting apart as they are edited.
 */
export function BrandLockup({ tone = "light", compact = false, className = "" }: BrandLockupProps) {
  const isDark = tone === "dark";

  return (
    <span className={`flex shrink-0 items-end gap-1.5 max-[360px]:gap-1 sm:gap-2 ${className}`}>
      <span
        className={
          compact
            ? "relative mx-0.5 translate-y-[3px] h-[42px] w-[42px] shrink-0 rounded-full border-2 border-[#C89B3C] bg-black overflow-hidden"
            : "relative mx-0.5 translate-y-[3px] h-[42px] w-[42px] max-[360px]:h-[30px] max-[360px]:w-[30px] shrink-0 rounded-full border-2 border-[#C89B3C] bg-black overflow-hidden sm:h-[50px] sm:w-[50px]"
        }
      >
        <span className="absolute inset-[3px] bottom-[7px] max-[360px]:inset-0.5 max-[360px]:bottom-1.5">
          <Image
            src="/images/hm-mascot-dark.png"
            alt=""
            fill
            sizes={compact ? "42px" : "(max-width: 360px) 30px, (max-width: 640px) 42px, 50px"}
            className="object-contain"
            unoptimized
          />
        </span>
      </span>
      <BrandWordmark
        className={compact ? "w-[140px]" : "w-[118px] max-[360px]:w-[94px] sm:w-[160px]"}
        {...(isDark
          ? {
              hmColor: "#FFFFFF",
              brandColor: "#FDE68A",
              taglineColor: "rgb(253 230 138 / 0.9)",
            }
          : {})}
      />
    </span>
  );
}
