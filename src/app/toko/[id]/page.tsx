import { MEDICINES } from '../../../lib/data.ts';
import { Product } from './product.tsx';

export const generateStaticParams = () => MEDICINES.map((m) => ({ id: m.id }));
export const dynamicParams = false;

export default async function Obat({ params }: { params: Promise<{ id: string }> }) {
  return <Product id={(await params).id} />;
}
