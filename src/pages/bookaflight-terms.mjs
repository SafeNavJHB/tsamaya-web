import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderMarkdown } from '../markdown.mjs';
import { pageHead, legalText, linkQ } from '../kit.mjs';

// Book A Flight app terms of use. Text in src/content/bookaflight-terms.md; see
// bookaflight-privacy.mjs for the pattern.
const here = dirname(fileURLToPath(import.meta.url));
const md = readFileSync(join(here, '..', 'content', 'bookaflight-terms.md'), 'utf8');
const { toc, html } = legalText(renderMarkdown(md.replace(/^#\s+.*\n/, '')));

const main = `
<section class="sec legal" aria-label="Book A Flight app terms of use text">
  <div class="wrap legal-in">
    ${toc}
    <article class="prose">${html}</article>
  </div>
  <p class="wrap legal-foot">${linkQ('Book A Flight app privacy policy', 'bookaflight-privacy.html')}${linkQ('All flight apps', 'flight.html')}</p>
</section>`;

export default {
  slug: 'bookaflight-terms.html',
  title: 'Book A Flight app terms of use',
  headTitle: 'Book A Flight app terms of use · Tsamaya',
  description:
    'The terms covering the Book A Flight app for flying schools: your school’s bookaflight site is the record, the monthly subscription, and what the app does not promise.',
  heroClass: 'sn page-legal',
  hud: false,
  body: [
    pageHead({ crumb: { href: 'flight.html', label: 'Flight apps' }, meta: 'Legal', title: 'Book A Flight app terms of use', lead: 'The agreement covering your use of the Book A Flight app, including the subscription and what it does not promise.' }),
    main,
  ].join('\n'),
};
