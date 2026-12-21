/** Templates and a filled-in sample for question files, in the three formats the import reads.
 *  The sample is five real questions that pass every check, one per rule worth showing. */

export const TEMPLATE_MD = `<!-- Kenly question file (Markdown). One question per "##" heading.
     Heading: [Beginner], [Expert] or [Master], then an id (letters, digits, dashes; optional but
     recommended: re-importing the same id updates the question instead of adding a copy).
     Then the question, 2 to 6 options with exactly one marked [x], and optional lines:
     > Explanation: why the answer is right (shown after answering)
     > Hook: a link or short pointer to learn more
     > Topics: up to 5 tags like env, secrets -->

## [Beginner] my-product-b01
Write the question here?
- [ ] A wrong option
- [x] The correct option
- [ ] Another wrong option
- [ ] One more wrong option
> Explanation: One or two sentences on why the correct option is right.
> Hook: Read more at https://docs.example.com/page
> Topics: topic-one, topic-two
`;

export const TEMPLATE_CSV = `id,level,question,option_1,option_2,option_3,option_4,correct_index,explanation,product_hook,topics
my-product-b01,Beginner,Write the question here?,A wrong option,The correct option,Another wrong option,One more wrong option,1,One or two sentences on why the correct option is right.,Read more at https://docs.example.com/page,topic-one; topic-two
`;

export const TEMPLATE_JSON = `[
  {
    "id": "my-product-b01",
    "level": "Beginner",
    "question": "Write the question here?",
    "options": ["A wrong option", "The correct option", "Another wrong option", "One more wrong option"],
    "correct_index": 1,
    "explanation": "One or two sentences on why the correct option is right.",
    "product_hook": "Read more at https://docs.example.com/page",
    "topics": ["topic-one", "topic-two"]
  }
]
`;

export const SAMPLE_MD = `<!-- A sample Kenly question file: five questions about .env files. Import it into a test quiz to see
     how questions look, or copy its shape for your own. -->

## [Beginner] sample-b01
Which file should list every variable a project needs, without real values, and be committed?
- [x] \`.env.example\`
- [ ] \`.env\`
- [ ] \`.env.local\`
- [ ] \`.gitignore\`
> Explanation: The example file documents the names for everyone; real values stay in the ignored \`.env\`.
> Topics: env

## [Beginner] sample-b02
Where should \`.env\` be listed so that Git never commits it?
- [ ] \`.env.example\`
- [ ] \`README.md\`
- [x] \`.gitignore\`
- [ ] \`package.json\`
> Explanation: Git skips the paths named in \`.gitignore\`, so secrets in \`.env\` stay on your machine.
> Topics: env, git

## [Expert] sample-e01
A secret was committed and pushed an hour ago. What must you do first?
- [ ] Delete the file in a new commit
- [ ] Rewrite the Git history to remove it
- [x] Revoke or rotate the secret at its provider
- [ ] Make the repository private
> Explanation: Anyone may already have copied it; only revoking it at the provider makes the leaked value useless.
> Topics: secrets, incident

## [Expert] sample-e02
Why should a frontend build never receive a server secret in a public variable such as \`VITE_API_SECRET\`?
- [ ] Build tools refuse variables that contain the word SECRET
- [x] Public variables are written into the JavaScript every visitor downloads
- [ ] The secret would expire after the build finishes
- [ ] Public variables are only available in development
> Explanation: Bundlers replace public variables with their values at build time, so anyone can read them in the browser.
> Topics: secrets, frontend

## [Master] sample-m01
Two services share one database password. What is the main benefit of giving each service its own credential instead?
- [ ] Fewer connections to the database
- [ ] Faster queries for each service
- [x] One credential can be revoked or rotated without breaking the other service
- [ ] The database no longer needs a firewall
> Explanation: Separate credentials limit the damage of a leak and let you rotate one without coordinating both services.
> Topics: secrets, least-privilege
`;
