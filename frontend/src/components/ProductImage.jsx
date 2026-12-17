import { useState } from 'react';
import { Package } from 'lucide-react';
import { getProductImage } from '../utils/productImage';

export default function ProductImage({ product, alt, iconSize = 40, className = '' }) {
  const src = getProductImage(product);
  const [failedSrc, setFailedSrc] = useState('');

  if (!src || failedSrc === src) {
    return <Package size={iconSize} className={className} aria-hidden="true" />;
  }

  return (
    <img
      src={src}
      alt={alt || product?.product_name || product?.name || 'School supply'}
      className={className}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}
