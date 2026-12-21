/** Where to add the `_kenly` TXT record at popular DNS hosts. Steps are short on purpose: the
 *  value and name are shown right above, and each host's own screen guides the rest. */
export interface DnsHost {
  id: string;
  name: string;
  steps: string[];
}

export const DNS_HOSTS: DnsHost[] = [
  {
    id: "cloudflare",
    name: "Cloudflare",
    steps: [
      "dash.cloudflare.com → your domain → DNS → Records → Add record.",
      "Type TXT, Name _kenly (Cloudflare adds your domain), Content: the value above, TTL Auto. Save.",
    ],
  },
  {
    id: "vercel",
    name: "Vercel",
    steps: [
      "Vercel dashboard → Domains → your domain (it must use Vercel's nameservers).",
      "Add a record: Name _kenly, Type TXT, Value: the value above. Save.",
    ],
  },
  {
    id: "netlify",
    name: "Netlify",
    steps: [
      "Netlify → Domains → your domain → DNS settings (Netlify DNS) → Add new record.",
      "Record type TXT, Name _kenly, Value: the value above. Save.",
    ],
  },
  {
    id: "namecheap",
    name: "Namecheap",
    steps: [
      "Domain List → Manage → Advanced DNS → Add new record → TXT Record.",
      "Host _kenly, Value: the value above, TTL Automatic. Save with the ✓.",
    ],
  },
  {
    id: "godaddy",
    name: "GoDaddy",
    steps: [
      "My Products → your domain → DNS → Add New Record.",
      "Type TXT, Name _kenly, Value: the value above. Save.",
    ],
  },
  {
    id: "route53",
    name: "AWS Route 53",
    steps: [
      "Route 53 → Hosted zones → your domain → Create record.",
      'Record name _kenly, Record type TXT, Value: the value above in double quotes ("kenly-verify=…"). Create.',
    ],
  },
  {
    id: "gcp",
    name: "Google Cloud DNS",
    steps: [
      "Cloud DNS → your zone → Add standard.",
      "DNS name _kenly, Resource record type TXT, TXT data: the value above. Create.",
    ],
  },
];

export const dnsCheckCommand = (domain: string) => `dig +short TXT _kenly.${domain}`;
