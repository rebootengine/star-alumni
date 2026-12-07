import { Suspense } from "react";
import { SchoolClient } from "./SchoolClient";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SchoolClient />
    </Suspense>
  );
}
