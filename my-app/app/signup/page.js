import Image from "next/image";
import ProfileForm from "@/component/ProfileForm";

export const metadata = {
  title: "Create your profile · DevTinder",
};

export default function SignupPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      <section className="hidden items-center bg-[#1b1730] px-6 py-12 sm:px-10 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-1/2 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-xl lg:mx-0">
          <Image
            src="/logo.png"
            alt="DevTinder"
            width={48}
            height={58}
            priority
            className="h-12 w-auto sm:h-14"
          />
          <h1 className="mt-8 text-4xl font-bold leading-[1.15] tracking-tight text-white lg:text-5xl">
            Create your profile
          </h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-[#a39eb4] sm:text-base">
            Tell developers who you are and what you build.
          </p>
        </div>
      </section>

      <section className="flex flex-1 justify-center bg-[#0e0c16] px-6 py-10 sm:px-10 lg:w-1/2 lg:px-16">
        <ProfileForm />
      </section>
    </main>
  );
}
