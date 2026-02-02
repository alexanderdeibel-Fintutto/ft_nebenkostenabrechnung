import React from 'react';
import LazyImage from './LazyImage';

export default function ImageOptimizer({
  src,
  alt,
  width,
  height,
  quality = 80,
  format = 'webp',
  className,
  ...props
}) {
  // Generate optimized image URL (if using image CDN)
  const getOptimizedUrl = (originalUrl) => {
    // If using Cloudinary, Imgix, or similar
    // return `https://cdn.example.com/${originalUrl}?w=${width}&q=${quality}&fm=${format}`;
    
    // For now, return original URL
    return originalUrl;
  };

  return (
    <LazyImage
      src={getOptimizedUrl(src)}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading="lazy"
      decoding="async"
      {...props}
    />
  );
}

// Utility to generate responsive image srcSet
export function generateSrcSet(baseUrl, sizes = [640, 750, 828, 1080, 1200]) {
  return sizes.map(size => `${baseUrl}?w=${size} ${size}w`).join(', ');
}

// Utility to calculate image dimensions
export function calculateAspectRatio(width, height) {
  return (height / width) * 100;
}