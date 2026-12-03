import { lazy, Suspense } from "react";
export default function dynamic(loader: () => Promise<any>, _opts?: unknown) {
  const C = lazy(async () => { const m = await loader(); return { default: m.default ?? m }; });
  return (props: any) => <Suspense fallback={null}><C {...props} /></Suspense>;
}
