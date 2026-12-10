export const HERO_PHOTOS = {
  primary: {
    src: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=80',
    alt: 'Freshly prepared warm harvest bowls and seasonal vegetables',
    fallbackColor: '#E8E3D5',
  },
  bakery: {
    src: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    alt: 'Artisan crusty sourdough loaves from a local bakery',
    fallbackColor: '#EFE4CE',
  },
  produce: {
    src: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    alt: 'Fresh organic fruits and leafy greens arranged in market crates',
    fallbackColor: '#DCE8D5',
  },
};

export const CATEGORY_MEDIA = {
  'Cooked Meals': {
    src: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80',
    alt: 'Warm freshly cooked surplus meals ready for pickup',
    fallbackColor: '#EFE4D2',
  },
  Bakery: {
    src: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    alt: 'Artisan bread loaves and fresh pastries',
    fallbackColor: '#F2E5CE',
  },
  'Fruits and Vegetables': {
    src: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80',
    alt: 'Crisp seasonal fruits and vegetables',
    fallbackColor: '#DFECD6',
  },
  'Packaged Food': {
    src: 'https://images.unsplash.com/photo-1584473457406-6240486418e9?auto=format&fit=crop&w=800&q=80',
    alt: 'Sealed pantry staples, grains, and packaged food boxes',
    fallbackColor: '#EAE3D3',
  },
  Dairy: {
    src: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
    alt: 'Fresh milk bottles, yogurt, and local dairy items',
    fallbackColor: '#F4EDE0',
  },
};

export function getCategoryMedia(category) {
  return (
    CATEGORY_MEDIA[category] ?? {
      src: HERO_PHOTOS.primary.src,
      alt: 'Surplus food ready for community rescue',
      fallbackColor: '#E5EBDD',
    }
  );
}
