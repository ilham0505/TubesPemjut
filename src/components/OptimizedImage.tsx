import React from 'react';
import { optimizeImageUrl } from '../utils/imageUrl';

interface OptimizedImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt: string;
  /** Gambar above-the-fold (hero/LCP) — muat lebih awal */
  priority?: boolean;
  /** Lebar maksimum untuk resize URL eksternal */
  width?: number;
}

export default function OptimizedImage({
  src,
  alt,
  priority = false,
  width = 400,
  className,
  ...rest
}: OptimizedImageProps) {
  const optimizedSrc = optimizeImageUrl(src, width);

  return (
    <img
      src={optimizedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={className}
      {...rest}
    />
  );
}
