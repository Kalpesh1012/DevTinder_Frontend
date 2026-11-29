import Image from "next/image";
import LoginForm from "@/component/LoginForm";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      <section className="hidden items-center bg-[#1b1730] px-6 py-12 sm:px-10 lg:flex lg:w-1/2 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-xl lg:mx-0">
          <Image
            src="/logo.png"
            alt="DevTinder"
            width={48}
            height={58}
            priority
            className="h-12 w-auto sm:h-14"
          />
          <h1 className="mt-8 text-[1.75rem] font-bold leading-[1.15] tracking-tight text-white sm:mt-10 sm:text-4xl lg:text-5xl">
            Swipe right on your
            <br />
            next <span className="text-[#ff4b7a]">pair-programmer.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-[#a39eb4] sm:text-base">
            Match with developers by skills, stack and what you want to build.
          </p>
        </div>
      </section>

      <section className="flex flex-1 items-center justify-center bg-[#0e0c16] px-6 py-12 sm:px-10 lg:w-1/2 lg:px-16">
        <LoginForm />
      </section>
    </main>
  );
}
