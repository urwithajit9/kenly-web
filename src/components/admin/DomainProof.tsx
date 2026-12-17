import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyCode } from "@/components/ui/CopyCode";
import { repo, type Product } from "@/lib/repo";
import { errorText, useAction } from "@/lib/use-repo";

/** Proving the domain is only needed for a directory listing under the product's own name. */
export function DomainProof({ product }: { product: Product }) {
  const check = useAction(() => repo.verifyDomain(product.id), ["product"]);
  if (product.domain_verified_at) {
    return (
      <p className="flex items-center gap-2 border-y border-border py-4 text-sm">
        <ShieldCheck className="size-5 text-success" aria-hidden />
        {product.domain} is verified.
      </p>
    );
  }
  const token = product.domain_token;
  return (
    <section className="space-y-4 border-y border-border py-6" aria-labelledby="proof">
      <h3 id="proof" className="font-semibold">
        Prove you own {product.domain}
      </h3>
      <p className="text-sm text-muted-foreground">
        Needed before the quiz can be listed in the directory under your product's name. Use either
        method, then check.
      </p>
      <CopyCode label={`DNS TXT record on _devproof.${product.domain}`} code={token} />
      <CopyCode
        label={`Or a meta tag on https://${product.domain}/`}
        code={`<meta name="devproof-verification" content="${token.replace("devproof-verify=", "")}">`}
      />
      <Button
        type="button"
        variant="outline"
        disabled={check.isPending}
        onClick={() => check.mutate(undefined)}
      >
        Check now
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {check.data && !check.data.verified
          ? "Not found yet. DNS changes can take a few minutes to appear."
          : ""}
      </p>
      {check.error && (
        <p role="alert" className="text-sm text-destructive">
          {errorText(check.error)}
        </p>
      )}
    </section>
  );
}
