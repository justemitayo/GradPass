import type { Tool } from "@/lib/gradpass-data";

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "GradPass",
    description:
      "Unified school login giving students legitimate browser-based access to department-licensed software.",
    url: "https://gradpass.edu",
  };
}

export function buildWebAppJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "GradPass",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    description:
      "Sign in once with your school email and open AutoCAD, MATLAB, ArcGIS and more in your browser through licenses your school already owns.",
  };
}

export function buildSoftwareJsonLd(tool: Tool) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: tool.category,
    softwareVersion: tool.version,
    operatingSystem: "Web Browser",
    description: tool.summary,
    provider: {
      "@type": "Organization",
      name: tool.vendor,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description:
        tool.license === "licensed"
          ? "Included with verified FUTA enrollment"
          : "Free and open-source",
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; item: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}
