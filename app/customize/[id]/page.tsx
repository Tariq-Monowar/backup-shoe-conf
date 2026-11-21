"use client";

import React, { use } from "react";
import { useRouter } from "next/navigation";
import CustomizerView from "@/components/customizer/CustomizerView";
import { getShoeConfigById } from "@/data/customizerConfig";

interface CustomizePageProps {
  params: Promise<{ id: string }>;
}

export default function CustomizePage({ params }: CustomizePageProps) {
  const router = useRouter();
  const { id } = use(params);
  const shoeConfig = getShoeConfigById(id);

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#F3F3F3]">
      <CustomizerView
        shoeConfig={shoeConfig}
        onClose={() => router.push(`/shoes/${id}`)}
      />
    </div>
  );
}
