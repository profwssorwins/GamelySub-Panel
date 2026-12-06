"use client";

import React from "react";
import { useParams } from "next/navigation";
import ResellerDashboardPage from "@/app/panel/page";
import ResellerKeysPage from "@/app/panel/keys/page";

// Nota: usamos imports diretos? Não — para passar basePath sem duplicar código, vamos criar componentes compartilhados abaixo.
export { ResellerDashboardPage, ResellerKeysPage };
