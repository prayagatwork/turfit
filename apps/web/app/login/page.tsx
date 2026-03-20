import { AuthForm } from "../../components/auth-form";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <AuthForm mode="login" nextPath={next} />
    </main>
  );
}
