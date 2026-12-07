import { Suspense } from "react";
import { WallClient } from "./WallClient";

export const metadata = { title: "The Wall" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-white" />}>
      <WallClient />
    </Suspense>
  );
}
