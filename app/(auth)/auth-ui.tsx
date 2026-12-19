import Image from "next/image";
import { Button } from "@/components/ui/button";

export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{title}</h1>
      <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

export function GoogleButton({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <Button variant="outline" onClick={onClick} loading={loading} className="w-full">
      <Image src="/google.svg" alt="" width={20} height={20} />
      Continue with Google
    </Button>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-gray-500">
      <span className="h-px flex-1 bg-gray-300" />
      or
      <span className="h-px flex-1 bg-gray-300" />
    </div>
  );
}
