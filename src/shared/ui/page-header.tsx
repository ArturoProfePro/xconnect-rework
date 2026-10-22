import { Breadcrumbs, type Crumb } from "@/shared/ui/breadcrumbs";

type PageHeaderProps = {
  title: string;
  description?: string;
  crumbs: Crumb[];
};

export function PageHeader({ title, description, crumbs }: PageHeaderProps) {
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance">{title}</h1>
      {description ? (
        <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>
      ) : null}
    </>
  );
}
