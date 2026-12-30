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
      <div className="w-full md:w-1/2 lg:w-[42%] flex flex-col items-center justify-center min-h-screen relative bg-slate-50 pt-[96px] sm:pt-[116px] pb-4">
        <main className="w-full flex-1 flex items-center justify-center px-3 sm:px-6 lg:px-8 z-10">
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
          className="absolute inset-y-0 left-0 right-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/svnit-bg-right.jpg')" }}
        />
        {/* Subtle edge-only feather so the entire SVNIT name stays fully visible and readable */}
        <div className="absolute inset-y-0 left-0 w-10 md:w-16 bg-gradient-to-r from-slate-50 via-slate-50/60 to-transparent" />
      </div>
    </div>
  );
}
