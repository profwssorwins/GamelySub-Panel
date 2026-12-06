"use client";

import React from "react";
import { useParams } from "next/navigation";
import ResellerShell from "@/components/ResellerShell";
import CatalogBrowser from "@/components/CatalogBrowser";

export default function BrandedResellerCatalogPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";

  return (
    <ResellerShell
      title="Catálogo de Jogos"
      subtitle="Explore jogos, filtre por categoria ou DRM e gere suas keys na hora"
      basePath={`/p/${slug}/panel`}
    >
      <CatalogBrowser
        searchEndpoint="/api/sub/games/search"
        generateEndpoint="/api/sub/keys/generate"
        isAdmin={false}
      />
    </ResellerShell>
  );
}
