import { useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPinned,
  Megaphone,
  Sprout,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { NewsCategoryId } from "../i18n/newsEvents";
import type { NewsEventImage } from "../services/newsEventsService";

const categoryIllustrations: Record<NewsCategoryId, LucideIcon> = {
  district: Landmark,
  mandal: Building2,
  village: MapPinned,
  program: Megaphone,
  health: HeartPulse,
  education: GraduationCap,
  farmer: Sprout,
  job: BriefcaseBusiness,
  skill: BriefcaseBusiness,
  cultural: Users,
  sports: Trophy,
  community: Users,
  awareness: Megaphone,
};

export function NewsFeaturedImage({
  image,
  category,
  categoryLabel,
  illustrationLabel = "Illustration",
  className = "",
}: {
  image: NewsEventImage | null;
  category: NewsCategoryId;
  categoryLabel: string;
  illustrationLabel?: string;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState("");
  const variants = image?.variants.slice().sort((left, right) => left.width - right.width) ?? [];
  const source = variants[variants.length - 1];
  const showImage = Boolean(source && source.url !== failedUrl);
  const Illustration = categoryIllustrations[category];

  return (
    <div className={`news-featured-media ${className}`}>
      {showImage && image ? (
        <img
          src={source.url}
          srcSet={variants.map((variant) => `${variant.url} ${variant.width}w`).join(", ")}
          sizes="(max-width: 760px) 100vw, (max-width: 1120px) 50vw, 360px"
          alt={image.altText}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(source.url)}
        />
      ) : (
        <div className={`news-category-illustration news-illustration-${category}`} role="img" aria-label={`${categoryLabel} ${illustrationLabel}`}>
          <Illustration aria-hidden="true" />
          <span>{categoryLabel}</span>
          <small>{illustrationLabel}</small>
        </div>
      )}
    </div>
  );
}
