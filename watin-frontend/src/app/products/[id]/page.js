import ProductDetails from '@/components/ProductDetails';

export default function ProductPage({ params }) {
  return <ProductDetails id={params.id} />;
}
