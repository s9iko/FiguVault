import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { getCategory, type Category } from "@/lib/categories";
import { formatPeso } from "@/lib/money";

/** The categories that have a 3D piece in public/pieces */
const pictured = new Set(["action-figures", "funko-pops", "designer-toys", "trading-cards", "blind-boxes", "sneakers", "watches"]);

/** Every slab is about as large as its category's share of the total. */
export function CategorySlabs({
  values, categories, limit, linked = false,
}: { values: { categoryId: string; value: number }[]; categories: Category[]; limit: number; linked?: boolean }) {
  const total = values.reduce((sum, { value }) => sum + value, 0);
  const parts = values.slice(0, limit).map(({ categoryId, value }) => ({ id: categoryId, name: getCategory(categoryId, categories).name, value }));
  const rest = values.slice(limit);
  if (rest.length > 0) {
    parts.push({ id: "", name: `${rest.length} more ${rest.length === 1 ? "category" : "categories"}`, value: rest.reduce((sum, { value }) => sum + value, 0) });
  }
  // Too small a share would leave no room for the name
  const share = (value: number) => Math.max(value, total / 50) || 1;
  // Three columns, each as wide as its share of the total
  const columns = [parts.slice(0, 1), parts.slice(1, 3), parts.slice(3)].filter((column) => column.length > 0);

  return (
    <div className="flex flex-col gap-3 lg:min-h-[31rem] lg:flex-row">
      {columns.map((column, index) => (
        <ul
          key={column[0].id} style={{ flexGrow: column.reduce((sum, { value }) => sum + share(value), 0) }}
          className={clsx("flex min-w-0 basis-0 gap-3 lg:min-w-72 lg:flex-col lg:flex-nowrap", index === 2 ? "flex-col" : "flex-wrap")}
        >
          {column.map(({ id, name, value }) => {
            const small = value < total / 12;
            return (
              <li
                key={id} style={{ flexGrow: share(value) }}
                className={clsx(
                  "slab relative flex min-w-fit basis-0 lg:min-w-0 justify-between overflow-hidden rounded-2xl px-5",
                  small ? "min-h-15 items-center gap-3" : "min-h-52 flex-col py-5 lg:min-h-36",
                  linked && "transition duration-300 hover:brightness-135",
                )}
              >
                {pictured.has(id) && !small && (
                  <Image src={`/pieces/${id}.webp`} alt="" width={640} height={640} sizes="28rem" className="absolute top-1/2 right-0 h-[96%] w-auto max-w-[80%] -translate-y-1/2 object-contain object-right" />
                )}
                <span className="relative">
                  {name}
                </span>
                <span className={clsx("relative tracking-tight", small ? "text-lg" : "text-3xl lg:text-4xl")}>{formatPeso(value)}</span>
                {linked && <Link href={id ? `/vault?show=${id}` : "/vault"} aria-label={`${name} in your vault`} className="absolute inset-0 rounded-2xl focus-visible:-outline-offset-2" />}
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
