import { useState } from "react";
import { Plus, Star, Clock3 } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import { Card } from "./ui";
import { ChoicePill } from "@/design-system/components/ChoicePill";
import { ngn } from "./view-support";
import type { Product } from "@/types";

function ProductCard({ product, onToggle }: { product: Product; onToggle: (id: string) => void }) {
  const catName = useCraveStore((s) => s.categories.find((c) => c.id === product.categoryId)?.name);
  return (
    <Card className={`overflow-hidden ${!product.available ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-xl bg-surface-subtle text-3xl">{product.image}</div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{product.name}</span>
              {product.popular && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
            </div>
            <div className="text-xs text-muted-foreground">{catName}</div>
            <div className="mt-0.5 font-bold text-copper">{ngn(product.price)}</div>
          </div>
        </div>
        <button
          onClick={() => onToggle(product.id)}
          className={`relative h-6 w-11 rounded-full transition-colors ${product.available ? "bg-emerald-500" : "bg-charcoal/20"}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${product.available ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>
      <p className="px-4 text-xs text-muted-foreground">{product.description}</p>
      <div className="flex items-center justify-between border-t border-border-subtle px-4 py-2.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock3 className="h-3.5 w-3.5" /> {product.prepTimeMin} min
        </span>
        <span className={product.stock === 0 ? "font-semibold text-rose-600" : product.stock < 20 ? "font-semibold text-amber-600" : ""}>
          {product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}
        </span>
      </div>
    </Card>
  );
}

export default function CatalogView() {
  const { products, categories, toggleProduct, addCategory } = useCraveStore();
  const [cat, setCat] = useState<string>("all");
  const [newCat, setNewCat] = useState("");
  const [showAddCat, setShowAddCat] = useState(false);

  const visible = cat === "all" ? products : products.filter((p) => p.categoryId === cat);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Catalog</h1>
          <p className="mt-1 text-sm text-muted-foreground">{products.length} products Â· {categories.length} categories</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-copper px-4 py-2.5 text-sm font-semibold text-white hover:bg-copperDeep">
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ChoicePill
          selected={cat === "all"}
          onClick={() => setCat("all")}
        >
          All
        </ChoicePill>
        {categories.map((c) => (
          <ChoicePill
            key={c.id}
            selected={cat === c.id}
            onClick={() => setCat(c.id)}
          >
            {c.name}
          </ChoicePill>
        ))}
        <button onClick={() => setShowAddCat((v) => !v)} className="flex items-center gap-1 rounded-full border border-dashed border-charcoal/20 px-3.5 py-1.5 text-sm font-medium text-copper hover:bg-surface-interactive">
          <Plus className="h-4 w-4" /> Category
        </button>
      </div>

      {showAddCat && (
        <div className="flex gap-2 rounded-xl border border-border bg-white p-3">
          <input
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="New category name"
            className="flex-1 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-copper"
          />
          <button
            onClick={() => {
              if (newCat.trim()) {
                addCategory(newCat.trim());
                setNewCat("");
                setShowAddCat(false);
              }
            }}
            className="rounded-lg bg-copper px-4 text-sm font-semibold text-white hover:bg-copperDeep"
          >
            Add
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <ProductCard key={p.id} product={p} onToggle={toggleProduct} />
        ))}
      </div>
      {visible.length === 0 && <Card className="p-10 text-center text-sm text-muted-foreground">No products in this category.</Card>}
    </div>
  );
}
