import { Suspense } from "react";
import { VerifyView } from "./VerifyView";

async function Inner({ params }: { params: PageProps<"/verify/[code]">["params"] }) {
  const { code } = await params;
  return <VerifyView code={decodeURIComponent(code)} />;
}

export default function Page(props: PageProps<"/verify/[code]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse bg-wash" />}>
      <Inner params={props.params} />
    </Suspense>
  );
}
