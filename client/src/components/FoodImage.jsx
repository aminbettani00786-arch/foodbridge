import { useState } from 'react';
import {
  Apple,
  Croissant,
  Milk,
  Package,
  Utensils,
} from 'lucide-react';
import { getCategoryMedia } from '../utils/foodImages.js';

const CATEGORY_ICONS = {
  'Cooked Meals': Utensils,
  Bakery: Croissant,
  'Fruits and Vegetables': Apple,
  'Packaged Food': Package,
  Dairy: Milk,
};

export default function FoodImage({
  src,
  alt,
  category,
  fallbackColor,
  className = '',
  imgClassName = '',
  fetchPriority,
  loading = 'lazy',
}) {
  const [failed, setFailed] = useState(false);
  const categoryMedia = getCategoryMedia(category);
  const resolvedSrc = src || categoryMedia.src;
  const resolvedAlt = alt || categoryMedia.alt;
  const resolvedBg = fallbackColor || categoryMedia.fallbackColor || '#E8E3D5';
  const FallbackIcon = CATEGORY_ICONS[category] || Utensils;

  return (
    <div
      style={{ backgroundColor: resolvedBg }}
      className={`relative overflow-hidden ${className}`.trim()}
    >
      {failed || !resolvedSrc ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#1F3D2B]/65">
          <FallbackIcon aria-hidden="true" className="h-7 w-7 stroke-[1.6]" />
          {category ? (
            <span className="text-[11px] font-medium tracking-wide uppercase">
              {category}
            </span>
          ) : null}
        </div>
      ) : (
        <img
          src={resolvedSrc}
          alt={resolvedAlt}
          loading={fetchPriority === 'high' ? undefined : loading}
          fetchPriority={fetchPriority}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`.trim()}
        />
      )}
    </div>
  );
}
