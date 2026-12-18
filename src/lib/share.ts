export interface BadgeShare {
  pageUrl: string;
  code: string;
  track: string;
  quizTitle: string;
  scorePct: number;
  issuedAt: string;
}

/** The text of a post: what happened, in the holder's voice, without claiming a certification. */
export function shareText(p: Pick<BadgeShare, "track" | "quizTitle" | "scorePct">) {
  return `I passed the ${p.track} track of the ${p.quizTitle} quiz on Kenly (${p.scorePct}%).`;
}

/** Links that open each site's own composer, filled in. Exported for tests. */
export function shareLinks(p: BadgeShare) {
  const text = shareText(p);
  const u = encodeURIComponent;
  const issued = new Date(p.issuedAt);
  return {
    // LinkedIn takes only the URL and builds the preview card from the page's og: tags (title, badge PNG).
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u(p.pageUrl)}`,
    x: `https://x.com/intent/post?text=${u(text)}&url=${u(p.pageUrl)}`,
    // Bluesky has no url parameter; a bare link in the text becomes a link card.
    bluesky: `https://bsky.app/intent/compose?text=${u(`${text}\n${p.pageUrl}`)}`,
    // LinkedIn's Add to profile form (Licenses & certifications), named so it reads as a quiz result.
    linkedinProfile:
      `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME` +
      `&name=${u(`${p.quizTitle}: ${p.track} track (Kenly quiz)`)}&organizationName=Kenly` +
      `&issueYear=${issued.getUTCFullYear()}&issueMonth=${issued.getUTCMonth() + 1}` +
      `&certUrl=${u(p.pageUrl)}&certId=${u(p.code)}`,
  };
}
