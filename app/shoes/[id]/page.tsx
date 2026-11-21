"use client";

import React, { use } from "react";
import { useRouter } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { getProductById } from "@/data/product";

interface ShoePageProps {
  params: Promise<{ id: string }>;
}

export default function ShoePage({ params }: ShoePageProps) {
  const router = useRouter();
  const { id } = use(params);
  const product = getProductById(id);

  return (
    <ProductDetail
      key={product.id}
      product={product}
      onBackToCatalog={() => router.push("/")}
    />
  );
}
