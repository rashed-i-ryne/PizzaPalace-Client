import Link from "next/link";

const HomePage = () => {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
      <h1 className="text-3xl font-bold">PizzaPalace</h1>
      <div className="flex gap-3">
        <Link href="/sign-in" className="px-5 py-2.5 bg-black text-white rounded-lg">
          Sign In
        </Link>
        <Link href="/sign-up" className="px-5 py-2.5 border rounded-lg bg-white">
          Register
        </Link>
      </div>
    </main>
  );
};

export default HomePage;