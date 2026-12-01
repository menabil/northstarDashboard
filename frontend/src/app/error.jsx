"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function ErrorBoundary({ error, reset }) {
  useEffect(() => {
    console.error("Application Error:", error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center py-20">
      <Container className="text-center max-w-md">
        <p className="system-page-accent text-base font-semibold">Error</p>
        <h1 className="system-page-title mt-2 text-3xl font-bold tracking-tight">
          Something went wrong
        </h1>
        <p className="system-page-copy mt-4 text-base">
          An unexpected error occurred. You can try reloading the page.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Button onClick={() => reset()}>Try Again</Button>
          <Link href="/">
            <Button className="ui-button-secondary">
              Go Home
            </Button>
          </Link>
        </div>
      </Container>
    </div>
  );
}
