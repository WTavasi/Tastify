import { html } from './html.js';
import { textPage } from './parts.js';

const PROJECT = 'https://github.com/WTavasi/Tastify';

export const about = () =>
  textPage({
    title: 'About Tastify',
    path: '/about',
    description: 'What Tastify is, how its dishes are chosen and who makes it.',
    lead: 'Tastify is a place to explore the world’s food, one dish at a time.',
    sections: [
      [
        'More than a recipe',
        html`<p>Most recipe sites answer “how do I make this?” Tastify starts a step earlier. What is this dish? Where does it come from? Why does one cook’s version taste nothing like another’s?</p>
        <p>Each dish has a short story, the different ways people make it, and links to full recipes. You can start from a <a href="/regions">region</a>, a <a href="/families">food family</a> or whatever is in your kitchen.</p>`,
      ],
      [
        'How dishes are chosen',
        html`<p>We want the whole world on the table, including cuisines that recipe sites often miss. There is still a long way to go, and some countries have only one dish or none yet.</p>
        <p>Many dishes belong to more than one place. We list every country a dish is closely tied to, and being listed is never a verdict on who made it first.</p>`,
      ],
      [
        'Where the stories come from',
        html`<p>Every dish page lists its sources. When people disagree about an origin, we say so. If you know better, <a href="${PROJECT}/issues" rel="noopener">tell us on GitHub</a>.</p>`,
      ],
      [
        'Recipes and photos',
        html`<p>We summarise each recipe and link to the author’s own site for the full method. Photos come from photographers who let others use their work, and the <a href="/credits">photo credits</a> name them all.</p>`,
      ],
      [
        'What you won’t find here',
        html`<p>There are no adverts, accounts, star ratings or “trending” lists. The <a href="/privacy">privacy page</a> says what happens when you visit.</p>`,
      ],
      [
        'Who makes it',
        html`<p>Tastify is a personal project and a portfolio piece. The code is <a href="${PROJECT}" rel="noopener">on GitHub</a> for anyone who would like to see how it works.</p>`,
      ],
    ],
  });
