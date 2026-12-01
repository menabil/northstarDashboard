import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center py-20">
      <Container className="text-center max-w-md">
        <p className="system-page-accent text-base font-semibold">404</p>
        <h1 className="system-page-title mt-2 text-3xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="system-page-copy mt-4 text-base">
          The page you are looking for does not exist.
        </p>
        <div className="mt-8 flex justify-center">
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </Container>
    </div>
  );
}
