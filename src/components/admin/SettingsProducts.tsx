import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { repo, type ProductName } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

const PRODUCTS: { id: ProductName; name: string; help: string }[] = [
  {
    id: "leads",
    name: "Kenly Leads",
    help: "Quiz to lead: calls to action by score, product hooks and a consented email opt-in.",
  },
  {
    id: "skills",
    name: "Kenly Skills",
    help: "Quiz to badge: badges claimed with an emailed code, verify pages, a badge wall and sponsored offers.",
  },
];

/** Workspace products. Each quiz then picks its modules in the quiz editor. */
export function Products() {
  const { workspace } = useAuth();
  const isOwner = workspace!.role === "owner";
  const current = useTenantQuery("products", repo.getProducts);
  const save = useAction(
    (p: ProductName[]) => repo.saveProducts(workspace!.id, p),
    ["products", "quiz"],
  );
  const [picked, setPicked] = useState<ProductName[]>([]);
  useEffect(() => {
    if (current.data) setPicked(current.data);
  }, [current.data]);
  const toggle = (id: ProductName, on: boolean) =>
    setPicked((p) => (on ? [...new Set([...p, id])] : p.filter((x) => x !== id)));
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(picked);
      }}
    >
      <h2 className="text-xl font-semibold">Products</h2>
      <p className="text-sm text-muted-foreground">
        Both are free. Turning one off hides its parts on every quiz in this workspace.
      </p>
      {PRODUCTS.map((p) => (
        <label key={p.id} className="flex min-h-11 items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1 size-5 accent-primary"
            checked={picked.includes(p.id)}
            disabled={!isOwner}
            onChange={(e) => toggle(p.id, e.target.checked)}
          />
          <span>
            <b>{p.name}</b>
            <span className="block text-muted-foreground">{p.help}</span>
          </span>
        </label>
      ))}
      {!picked.length && (
        <p role="alert" className="text-sm text-destructive">
          Keep at least one product on.
        </p>
      )}
      {save.error && (
        <p role="alert" className="text-sm text-destructive">
          {errorText(save.error)}
        </p>
      )}
      {isOwner ? (
        <Button type="submit" disabled={save.isPending || !picked.length}>
          <Save />
          Save products
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">Only owners can change products.</p>
      )}
      <span role="status" className="ml-3 text-sm text-muted-foreground">
        {save.isSuccess ? "Saved." : ""}
      </span>
    </form>
  );
}
