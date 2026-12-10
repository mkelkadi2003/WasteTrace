import type { Metadata } from "next";
import { PreviewWorkspace } from "@/components/preview/PreviewWorkspace";
import { normalizePreviewRole } from "@/lib/preview-data";

export const metadata: Metadata = {
  title: "معاينة لوحة التحكم",
  description: "معاينة تصميم لوحات تحكم WasteTrace للأدوار الأربعة.",
  robots: { index: false, follow: false },
};

type PreviewPageProps = {
  searchParams: Promise<{ role?: string | string[] }>;
};

export default async function PreviewPage({ searchParams }: PreviewPageProps) {
  const params = await searchParams;
  const initialRole = normalizePreviewRole(params.role);

  return <PreviewWorkspace initialRole={initialRole} />;
}
