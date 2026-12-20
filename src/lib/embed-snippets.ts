// The Embed guide's per-tool instructions. Kept as data so the guide and its tests share one source.
export interface EmbedStep {
  label: string;
  code: string;
}
export interface EmbedTool {
  id: string;
  name: string;
  intro: string;
  steps: EmbedStep[];
}

const WIDGET = "https://cdn.kenly.dev/widget.js";

export function embedTools(quiz = "kenly/env-and-secrets", host = "your-workspace"): EmbedTool[] {
  const hosted = `https://kenly.dev/q/${quiz}?host=${host}&return=https%3A%2F%2Fdocs.example.com`;
  return [
    {
      id: "html",
      name: "HTML",
      intro: "Any site that can add a script tag: Hugo, MkDocs, Sphinx, Jekyll, a plain page.",
      steps: [
        {
          label: "Once per page, or in your layout",
          code: `<script src="${WIDGET}" defer></script>`,
        },
        {
          label: "Where the quiz goes",
          code: `<kenly-quiz quiz="${quiz}" host="${host}" mode="inline"></kenly-quiz>\n\n<!-- or a button that opens it -->\n<kenly-quiz quiz="${quiz}" host="${host}" mode="modal" label="Test your knowledge"></kenly-quiz>`,
        },
        {
          label: "Optional: a corner card that offers the quiz after a few seconds",
          code: `<kenly-quiz quiz="${quiz}" host="${host}" mode="nudge" delay="5"></kenly-quiz>`,
        },
      ],
    },
    {
      id: "react",
      name: "Next.js / React",
      intro:
        "A component for React 18 and 19, Next.js App Router included. It loads the widget itself.",
      steps: [
        { label: "Install", code: "npm i @kenly/react" },
        {
          label: "Use it in a page or MDX",
          code: `import { KenlyQuiz } from "@kenly/react";\n\n<KenlyQuiz quiz="${quiz}" host="${host}" />\n<KenlyQuiz quiz="${quiz}" host="${host}" mode="nudge" delay={5} />`,
        },
      ],
    },
    {
      id: "docusaurus",
      name: "Docusaurus",
      intro: "A plugin that loads the widget on every page, plus <KenlyQuiz> for MDX.",
      steps: [
        { label: "Install", code: "npm i @kenly/docusaurus" },
        {
          label: "docusaurus.config.js",
          code: `plugins: [\n  ["@kenly/docusaurus", {\n    host: "${host}",\n    nudge: { quiz: "${quiz}", paths: ["/"] }, // optional\n  }],\n],`,
        },
        {
          label: "src/theme/MDXComponents.js",
          code: `import MDXComponents from "@theme-original/MDXComponents";\nimport KenlyQuiz from "@kenly/docusaurus/KenlyQuiz";\nexport default { ...MDXComponents, KenlyQuiz };`,
        },
        { label: "Any .mdx page", code: `<KenlyQuiz quiz="${quiz}" />` },
      ],
    },
    {
      id: "astro",
      name: "Astro / Starlight",
      intro:
        "An integration that loads the widget, plus a KenlyQuiz component for .mdx and .astro pages.",
      steps: [
        { label: "Install", code: "npm i @kenly/astro" },
        {
          label: "astro.config.mjs",
          code: `import kenly from "@kenly/astro";\n\nintegrations: [\n  starlight({ /* … */ }),\n  kenly({ host: "${host}", nudge: { quiz: "${quiz}", paths: ["/"] } }),\n],`,
        },
        {
          label: "Any .mdx page",
          code: `import KenlyQuiz from "@kenly/astro/KenlyQuiz.astro";\n\n<KenlyQuiz quiz="${quiz}" />`,
        },
      ],
    },
    {
      id: "vitepress",
      name: "VitePress",
      intro:
        "A config helper that adds the widget and tells Vue about <kenly-quiz>, plus a component.",
      steps: [
        { label: "Install", code: "npm i @kenly/vitepress" },
        {
          label: ".vitepress/config.mjs",
          code: `import { defineConfig } from "vitepress";\nimport { withKenly } from "@kenly/vitepress";\n\nexport default withKenly(defineConfig({ /* … */ }), { host: "${host}" });`,
        },
        {
          label: ".vitepress/theme/index.js",
          code: `import DefaultTheme from "vitepress/theme";\nimport { KenlyQuiz } from "@kenly/vitepress/theme";\n\nexport default { extends: DefaultTheme, enhanceApp({ app }) { app.component("KenlyQuiz", KenlyQuiz); } };`,
        },
        { label: "Any page", code: `<KenlyQuiz quiz="${quiz}" />` },
      ],
    },
    {
      id: "mintlify",
      name: "Mintlify",
      intro:
        "Mintlify runs any .js file in your docs folder on every page. Use it for the corner card; link to quizzes from pages.",
      steps: [
        {
          label: "kenly.js in your docs folder",
          code: `(function () {\n  var s = document.createElement("script");\n  s.src = "${WIDGET}"; s.defer = true; document.head.appendChild(s);\n  var q = document.createElement("kenly-quiz");\n  q.setAttribute("quiz", "${quiz}"); q.setAttribute("host", "${host}");\n  q.setAttribute("mode", "nudge"); q.setAttribute("delay", "5");\n  document.body.appendChild(q);\n})();`,
        },
        {
          label: "In a page: a card that links to the quiz",
          code: `<Card title="Test your knowledge" icon="graduation-cap" href="${hosted}">\n  A short quiz with a badge you can share.\n</Card>`,
        },
      ],
    },
    {
      id: "link",
      name: "Link",
      intro:
        "Where scripts can't run: READMEs, GitBook, emails, social posts. A Back to your site bar stays on top, and the result links back too.",
      steps: [
        { label: "Link", code: hosted },
        {
          label: "README badge",
          code: `[![Test your knowledge](https://img.shields.io/badge/quiz-test%20your%20knowledge-4F46E5)](${hosted})`,
        },
      ],
    },
    {
      id: "iframe",
      name: "Iframe",
      intro:
        "When neither a script nor a link fits. Prefer the web component: it follows your page's theme and size.",
      steps: [
        {
          label: "Iframe",
          code: `<iframe src="https://kenly.dev/embed/${quiz}" title="Quiz" width="100%" height="720"></iframe>`,
        },
      ],
    },
  ];
}
