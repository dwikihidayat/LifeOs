import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const requestedPath = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath =
    requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
      ? requestedPath
      : "/";

  return <LoginForm nextPath={nextPath} />;
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense fallback={<LoginForm nextPath="/" />}>
      <LoginContent searchParams={props.searchParams} />
    </Suspense>
  );
}
