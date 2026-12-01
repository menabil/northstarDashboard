import { Container } from "@/components/ui/Container";

export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center py-24">
      <Container size="sm" className="flex flex-col items-center gap-4">
        <div className="loading-spinner h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
        <p className="loading-copy text-sm font-medium">
          Loading content...
        </p>
      </Container>
    </div>
  );
}
