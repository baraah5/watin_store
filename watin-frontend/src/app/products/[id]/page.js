import ProductDetails from '@/components/ProductDetails';

export default function ProductPage({ params }) {
  return (
    <div className="py-8">
      <ProductDetails id={params.id} />
    </div>
  );
}