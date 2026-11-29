import Image from "next/image";
import { cn } from "@/lib/utils";

// Orange logo in light theme, white logo in dark; CSS swaps them so there's no hydration flash.
export default function ThemeLogo({ className, sizes, priority }: { className?: string; sizes: string; priority?: boolean }) {
  return (
    <>
      <Image src="/assets/logo-lights.webp" alt="IELTS Wallet" width={1853} height={849} sizes={sizes} priority={priority} className={cn(className, "dark:hidden")} />
      <Image src="/assets/logo-dark.webp" alt="IELTS Wallet" width={738} height={338} sizes={sizes} priority={priority} className={cn(className, "hidden dark:block")} />
    </>
  );
}
