import { Suspense } from "react";
import { GuardianView } from "./GuardianView";

async function Inner({ params }: { params: PageProps<"/guardian/[id]">["params"] }) {
  const { id } = await params;
  return <GuardianView id={decodeURIComponent(id)} />;
}

export default function Page(props: PageProps<"/guardian/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse bg-wash" />}>
      <Inner params={props.params} />
    </Suspense>
  );
}
