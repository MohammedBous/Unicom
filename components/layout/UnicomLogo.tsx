import Image from "next/image";

interface UnicomLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showTagline?: boolean;
}

export function UnicomLogo({
  size = "md",
  variant = "dark",
  showTagline = true,
}: UnicomLogoProps) {
  const dimensions =
    size === "sm" ? 32 : size === "lg" ? 44 : 40;

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex items-center justify-center rounded-xl shadow-sm overflow-hidden ${
          variant === "light" ? "ring-1 ring-white/20" : "ring-1 ring-brand-950/20"
        }`}
        style={{ width: dimensions, height: dimensions }}
      >
        <Image
          src="/images/unicom-logo.svg"
          alt="Unicom logo"
          width={dimensions}
          height={dimensions}
          className="h-full w-full object-contain"
          priority
        />
      </div>
      <div className="flex flex-col">
        <span
          className={`font-extrabold tracking-tight leading-none ${
            size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl"
          } ${variant === "light" ? "text-white" : "text-brand-950"}`}
        >
          Unicom
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wide uppercase mt-0.5 ${
              variant === "light" ? "text-brand-200" : "text-brand-700"
            }`}
          >
            United Commerce
          </span>
        )}
      </div>
    </div>
  );
}
