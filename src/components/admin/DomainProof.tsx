import { useState } from "react";
import { Info, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyCode } from "@/components/ui/CopyCode";
import { DNS_HOSTS, dnsCheckCommand } from "@/lib/dns-help";
import { repo, type Product } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

/** Proving the domain is only needed for a directory listing under the product's own name. */
export function DomainProof({ product }: { product: Product }) {
  const check = useAction(
    (recheck: boolean) => repo.verifyDomain(product.id, recheck),
    ["product", "proof"],
  );
  if (product.domain_verified_at) return <Verified product={product} recheck={check} />;

  const token = product.domain_token;
  return (
    <section className="space-y-4 border-y border-border py-6" aria-labelledby="proof">
      <h3 id="proof" className="font-semibold">
        Prove you own {product.domain}
      </h3>
      <p className="text-sm text-muted-foreground">
        Needed only before the quiz can be listed in Kenly's directory under your product's name.
        Embedding and the hosted page work without it. Use either method, then check.
      </p>
      <CopyCode label={`DNS TXT record · name _kenly.${product.domain} · value`} code={token} />
      <DnsHelp domain={product.domain} />
      <CopyCode
        label={`Or a meta tag in the <head> of https://${product.domain}/`}
        code={`<meta name="kenly-verification" content="${token.replace("kenly-verify=", "")}">`}
      />
      <Button
        type="button"
        variant="outline"
        disabled={check.isPending}
        onClick={() => check.mutate(false)}
      >
        {check.isPending ? "Checking…" : "Check now"}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {check.data && !check.data.verified
          ? "Not found yet. DNS changes can take a few minutes to appear; try again shortly."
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

function Verified({
  product,
  recheck,
}: {
  product: Product;
  recheck: ReturnType<typeof useAction<boolean, Awaited<ReturnType<typeof repo.verifyDomain>>>>;
}) {
  // How and when it was proven; reading it doesn't look up DNS again.
  const details = useTenantQuery("proof", () => repo.verifyDomain(product.id, false));
  const d = recheck.data ?? details.data;
  const when = d?.verified_at ?? product.domain_verified_at;
  return (
    <section className="space-y-2 border-y border-border py-4 text-sm" aria-label="Domain proof">
      <p className="flex items-center gap-2">
        <ShieldCheck className="size-5 text-success" aria-hidden />
        <span>
          <strong>{product.domain}</strong> is verified
          {when ? ` on ${new Date(when).toLocaleDateString()}` : ""}
          {d?.method ? ` by ${d.method === "dns" ? "DNS TXT record" : "meta tag"}` : ""}.
        </span>
      </p>
      <p className="text-xs text-muted-foreground">
        You can leave the TXT record or tag in place; Kenly doesn't remove a proof by itself.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={recheck.isPending}
          onClick={() => recheck.mutate(true)}
        >
          <RefreshCw className={recheck.isPending ? "animate-spin" : ""} /> Check again
        </Button>
        <span role="status" className="text-xs text-muted-foreground">
          {recheck.data?.found_now === true && "Found just now."}
          {recheck.data?.found_now === false &&
            "Not found just now (moved DNS?). The domain stays verified; re-add the record if you need to prove it again."}
        </span>
      </div>
      {recheck.error && (
        <p role="alert" className="text-destructive">
          {errorText(recheck.error)}
        </p>
      )}
    </section>
  );
}

/** Short steps for adding the TXT record at popular DNS hosts. */
function DnsHelp({ domain }: { domain: string }) {
  const [host, setHost] = useState(DNS_HOSTS[0]!.id);
  const h = DNS_HOSTS.find((x) => x.id === host) ?? DNS_HOSTS[0]!;
  return (
    <details className="rounded-lg border border-border bg-card/50 px-4 py-3 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-2 font-medium">
        <Info className="size-4 text-primary" aria-hidden />
        How to add a TXT record at your DNS host
      </summary>
      <div className="mt-3 space-y-3">
        <p className="text-muted-foreground">
          The record's name is <code className="font-mono">_kenly</code>: most hosts add{" "}
          <code className="font-mono">.{domain}</code> themselves, so don't type the domain.
        </p>
        <div role="tablist" aria-label="DNS host" className="flex flex-wrap gap-1.5">
          {DNS_HOSTS.map((x) => (
            <button
              key={x.id}
              role="tab"
              type="button"
              aria-selected={x.id === host}
              onClick={() => setHost(x.id)}
              className={
                "tap rounded-md border px-2.5 text-xs " +
                (x.id === host
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground")
              }
            >
              {x.name}
            </button>
          ))}
        </div>
        <ol role="tabpanel" aria-label={h.name} className="list-decimal space-y-1 pl-5">
          {h.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <CopyCode
          label="Check it from a terminal (it should print the value)"
          code={dnsCheckCommand(domain)}
        />
      </div>
    </details>
  );
}
