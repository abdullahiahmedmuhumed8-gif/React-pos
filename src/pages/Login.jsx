import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Delete } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../hooks/useTranslation";

const PIN_LENGTH = 4;

export default function Login() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const t = useTranslation();

  const handleDigit = (digit) => {
    if (pin.length >= PIN_LENGTH) return;
    setError("");
    const next = pin + digit;
    setPin(next);

    if (next.length === PIN_LENGTH) {
      const result = login(next);
      if (result.success) {
        setTimeout(() => navigate("/dashboard"), 150);
      } else {
        setError(result.error);
        setShake(true);
        setTimeout(() => {
          setPin("");
          setShake(false);
        }, 400);
      }
    }
  };

  const handleBackspace = () => {
    setError("");
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div className="min-h-screen flex bg-ink">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-ink-soft border-r border-surface-line px-14 py-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, var(--color-turmeric) 0, var(--color-turmeric) 1px, transparent 1px, transparent 22px)",
          }}
        />
        <div className="relative">
          <p className="font-display text-2xl font-semibold text-cream tracking-tight">
            Hilib<span className="text-turmeric">POS</span>
          </p>
          <p className="text-sm text-cream-faint mt-1">Restaurant point of sale</p>
        </div>

        <div className="relative space-y-6">
          <p className="font-display text-4xl leading-tight text-cream max-w-md">
            Bariis, hilib, canjeero — order to table in seconds.
          </p>
          <div className="flex flex-wrap gap-2">
            {["Bariis", "Baasto", "Canjeero", "Ugali", "Cambuulo", "Hilib", "Drinks"].map((tag) => (
              <span
                key={tag}
                className="text-xs uppercase tracking-wide text-cream-faint border border-surface-line rounded-full px-3 py-1.5"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-cream-faint">
          Eastleigh, Nairobi &middot; Built for busy service
        </p>
      </div>

      {/* Login panel */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10 text-center">
            <p className="font-display text-2xl font-semibold text-cream tracking-tight">
              Hilib<span className="text-turmeric">POS</span>
            </p>
          </div>

          <h2 className="font-display text-2xl font-semibold text-cream text-center">
            {t("staffSignIn")}
          </h2>
          <p className="text-sm text-cream-faint text-center mt-1.5">
            {t("enterPin")}
          </p>

          <div
            className={`flex items-center justify-center gap-4 mt-10 mb-2 ${
              shake ? "animate-[shake_0.4s]" : ""
            }`}
          >
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <span
                key={i}
                className={`w-4 h-4 rounded-full border-2 transition-colors ${
                  i < pin.length
                    ? error
                      ? "bg-chili border-chili"
                      : "bg-turmeric border-turmeric"
                    : "border-surface-line"
                }`}
              />
            ))}
          </div>

          <p className={`text-center text-sm h-5 ${error ? "text-chili-soft" : "text-transparent"}`}>
            {error || "placeholder"}
          </p>

          <div className="grid grid-cols-3 gap-3 mt-6">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <button
                key={digit}
                onClick={() => handleDigit(digit)}
                className="h-16 rounded-xl bg-surface border border-surface-line text-cream font-display text-xl font-medium hover:bg-surface-raised hover:border-turmeric/40 active:scale-95 transition-all"
              >
                {digit}
              </button>
            ))}
            <div />
            <button
              onClick={() => handleDigit("0")}
              className="h-16 rounded-xl bg-surface border border-surface-line text-cream font-display text-xl font-medium hover:bg-surface-raised hover:border-turmeric/40 active:scale-95 transition-all"
            >
              0
            </button>
            <button
              onClick={handleBackspace}
              className="h-16 rounded-xl flex items-center justify-center text-cream-faint hover:text-cream transition-colors"
            >
              <Delete size={20} />
            </button>
          </div>

          <p className="text-center text-xs text-cream-faint mt-8">
            Demo PIN: <span className="font-mono text-cream-muted">1234</span> (Admin)
          </p>
        </div>
      </div>
    </div>
  );
}
