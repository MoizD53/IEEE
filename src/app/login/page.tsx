import LoginForm from "@/components/LoginForm";
import ConferenceNavbar from "@/components/ConferenceNavbar";
import BackgroundSlideshow from "@/components/BackgroundSlideshow";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans relative">
      {/* Top Floating Navbar - Absolutely positioned to span across the whole layout */}
      <div className="absolute top-0 left-0 w-full z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto w-full max-w-[1320px]">
          <ConferenceNavbar variant="floating" />
        </div>
      </div>

      {/* Left Side: Authentication Panel */}
      <div className="w-full md:w-1/2 lg:w-[42%] flex flex-col items-center justify-center min-h-screen relative bg-slate-50 pt-[120px] pb-4">
        <main className="w-full flex-1 flex items-center justify-center px-4 sm:px-8 z-10">
          <LoginForm />
        </main>

        {/* Compact Footer */}
        <footer className="w-full py-4 px-4 text-center z-10 shrink-0">
          <p className="text-xs text-slate-500 font-medium">
            &copy; 2027 &ldquo;GSCon&rdquo; IEEE Conference Session Portal &bull; SVNIT Surat &bull; All Rights Reserved.
          </p>
        </footer>
      </div>

      {/* Right Side: Campus Image */}
      {/* Hidden on mobile, takes 58% width on large screens */}
      <div className="hidden md:block md:w-1/2 lg:w-[58%] relative overflow-hidden bg-slate-50">
        <div
          className="absolute inset-0 bg-contain bg-right bg-no-repeat md:bg-[length:100%_auto] lg:bg-[position:right_center]"
          style={{ backgroundImage: "url('/svnit-bg-right.jpg')" }}
        />
        {/* Soft airy wash to match the slate-50 panel aesthetic */}
        <div className="absolute inset-0 bg-white/15" />
        <div className="absolute inset-0 bg-[#0F172A]/5 mix-blend-multiply" />

        {/* Gradient blend on the left edge to seamlessly merge with the bg-slate-50 of the left panel */}
        <div className="absolute inset-y-0 left-0 w-1/2 md:w-[40%] lg:w-[28%] bg-gradient-to-r from-slate-50 via-slate-50/75 to-transparent" />
        <div className="absolute inset-y-0 left-0 w-12 md:w-20 bg-slate-50 [mask-image:linear-gradient(to_right,black,transparent)]" />
      </div>
    </div>
  );
}
