export function getProductImage(product) {
  const imageUrl = typeof product === 'string' ? '' : product?.image_url;
  if (imageUrl) return imageUrl;

  const productName = typeof product === 'string'
    ? product
    : product?.product_name || product?.name || '';
  const name = productName.toLowerCase();

  if (name.includes('bag')) return '/images/school-bag.jpg';
  if (name.includes('crayon') || name.includes('watercolor')) return '/images/crayons.jpg';
  if (name.includes('bond') || name.includes('paper') || name.includes('notebook')) return '/images/bond-paper.jpg';
  if (name.includes('ruler')) return '/images/ruler.jpg';
  if (name.includes('blue')) return '/images/ballpen-blue.jpg';
  if (name.includes('pen') || name.includes('pencil')) return '/images/ballpen.black.jpg';
  return null;
}
