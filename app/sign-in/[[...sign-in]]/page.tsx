import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F5F2] p-4">
      <SignIn />
    </div>
  );
}

