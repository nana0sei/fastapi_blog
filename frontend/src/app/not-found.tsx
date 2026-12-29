import { Link } from "react-transition-progress/next";

import { Container } from "@/components/layout/container";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container>
      <EmptyState
        title="Page not found"
        description="The page you're looking for doesn't exist."
        action={
          <Button asChild variant="outline">
            <Link href="/">Back home</Link>
          </Button>
        }
      />
    </Container>
  );
}
