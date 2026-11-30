/** Illustrated stand-in photos for the kit specimens (real photos arrive in P03). */
const svg = (body: string, bg: [string, string]) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><ellipse cx="200" cy="248" rx="140" ry="14" fill="#000" opacity=".08"/>${body}</svg>`)

const caseBody = (scratch: boolean) => `
  <rect x="80" y="92" width="240" height="150" rx="18" fill="#1E5E8C"/>
  <rect x="80" y="92" width="240" height="38" rx="18" fill="#2A75AA"/>
  <rect x="80" y="118" width="240" height="12" fill="#2A75AA"/>
  <rect x="170" y="70" width="60" height="26" rx="10" fill="none" stroke="#163F5F" stroke-width="9"/>
  <rect x="104" y="150" width="60" height="16" rx="4" fill="#E9EEF3"/>
  <rect x="244" y="136" width="20" height="30" rx="5" fill="#163F5F"/><rect x="136" y="136" width="20" height="30" rx="5" fill="#163F5F" opacity="0"/>
  <circle cx="280" cy="210" r="9" fill="#163F5F" opacity=".5"/>
  ${scratch ? '<path d="M206 176 l38 22 M212 172 l30 18" stroke="#E9EEF3" stroke-width="3" stroke-linecap="round" opacity=".85"/>' : ''}`

export const kitCaseBefore = svg(caseBody(false), ['#F4F6F8', '#E3E7EC'])
export const kitCaseAfter = svg(caseBody(true), ['#F2F3F5', '#DFE3E8'])
export const kitCaseGhost = svg(caseBody(false), ['#000', '#000'])
