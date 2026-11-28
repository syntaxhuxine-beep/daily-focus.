import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Card } from '@project/components/ui/card';
import PageHeader from '../components/PageHeader';
import type { NavItem } from '../lib/nav';

export default function ComingSoonPage({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <div>
      <PageHeader title={item.label} description={item.description} />
      <Card className="flex flex-col items-center justify-center gap-4 border-dashed px-6 py-16 text-center shadow-none">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">{item.label} is on the way</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            This section is part of the foundation build. Its features will be added next.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />Back to dashboard</Link>
        </Button>
      </Card>
    </div>
  );
}
