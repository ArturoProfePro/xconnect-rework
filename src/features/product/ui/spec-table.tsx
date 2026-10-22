import type { ProductAttributeValue } from "@/entities/product";

type SpecTableProps = {
  specs: ProductAttributeValue[];
};

export function SpecTable({ specs }: SpecTableProps) {
  if (specs.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Характеристики товара</caption>
        <tbody>
          {specs.map((spec, index) => (
            <tr key={spec.slug} className={index % 2 === 0 ? "bg-muted/30" : undefined}>
              <th
                scope="row"
                className="w-1/2 border-b border-border/60 px-4 py-2.5 text-left align-top font-normal text-muted-foreground last:border-b-0"
              >
                {spec.name}
              </th>
              <td className="border-b border-border/60 px-4 py-2.5 align-top font-medium last:border-b-0">
                {spec.value}
                {spec.unit ? <span className="ml-1 text-muted-foreground">{spec.unit}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
