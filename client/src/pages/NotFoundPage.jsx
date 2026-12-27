import { Link } from 'react-router-dom';
import { Button } from '../shared/ui/Button';
import { EmptyState } from '../shared/ui/ErrorFallbacks';

export function NotFoundPage() {
  return (
    <main className="not-found-shell">
      <div className="not-found-shell__inner">
        <EmptyState
          eyebrow="404"
          title="Page not found"
          description="No page exists at this address."
          action={
            <Button as={Link} to="/" variant="primary" size="sm">
              Back to feed
            </Button>
          }
        />
      </div>
    </main>
  );
}

export default NotFoundPage;
