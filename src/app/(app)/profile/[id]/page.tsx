import { Suspense } from "react";
import { ProfileView } from "./ProfileView";

async function Inner({ params }: { params: PageProps<"/profile/[id]">["params"] }) {
  const { id } = await params;
  return <ProfileView id={id} />;
}

export default function Page(props: PageProps<"/profile/[id]">) {
  return (
    <Suspense fallback={null}>
      <Inner params={props.params} />
    </Suspense>
  );
}
