"use client";

import type { ChangeEvent } from "react";
import type { ListingSort } from "@/types/marketplace";

export function SortSelect({ sort }: { sort: ListingSort }) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <select name="sort" defaultValue={sort} aria-label="Sort listings" onChange={handleChange}
      className="col-span-2 row-start-2 h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring sm:w-auto">
      <option value="newest">Newest first</option>
      <option value="price_asc">Price: Low to high</option>
      <option value="price_desc">Price: High to low</option>
    </select>
  );
}
