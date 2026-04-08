import ProductDetailsContent from "./ProductDetailsContent";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/products/${id}`
  ).then((res) => res.json());

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/products/${id}`,
    {
      cache: "no-store",
    }
  ).then((res) => res.json());

  return <ProductDetailsContent product={product} />;
}
