import { html } from './html.js';
import { layout } from './parts.js';

const UPDATED = '25 December 2026';
const ISSUES = 'https://github.com/WTavasi/Tastify/issues';

/** A page of plain text, as pairs of a heading and what goes under it. */
const textPage = ({ title, description, lead, sections }) =>
  layout({
    title,
    description,
    main: html`
    <div class="intro"><h1>${title}</h1><p class="lead">${lead}</p></div>
    <div class="block block-close reading">${sections.map(([heading, text]) => html`<section><h2>${heading}</h2>${text}</section>`)}
      <p class="quiet">Last updated ${UPDATED}</p></div>`,
  });

export const privacy = () =>
  textPage({
    title: 'Privacy',
    description: 'What Tastify keeps, what it does not, and who else is involved.',
    lead: 'Tastify has no accounts, adverts or tracking, and it sets no cookies.',
    sections: [
      [
        'What stays in your browser',
        html`<p>Your favourites and your last four searches that found something are saved in this browser, on this device. They are never sent to us as a list.</p>
        <p>To remove a favourite, press its button again. To remove the searches, choose “Clear recent searches” in the search bar. Clearing this site’s data in your browser removes both.</p>`,
      ],
      [
        'What reaches our server',
        html`<p>Like any website, Tastify receives a request each time you open a page. It includes your IP address, your type of browser and the address of the page. What you type in the search bar is sent as you type, to find suggestions, and a search becomes part of the page’s address. Please don’t put anything personal in a search.</p>
        <p>We use this only to show you the page, keep the site working and protect it from misuse. We do not use it to work out who you are, and we never sell it. To stop misuse, the server counts how many searches and other requests come from each IP address. The count is held in memory, never saved, and starts again every minute.</p>`,
      ],
      [
        'Our hosting company',
        html`<p>Tastify runs on Vercel, which handles every request for us, in the United States and other countries. We can look at records of recent requests for about an hour. Vercel may keep its own records for longer, and uses IP addresses to work out a visitor’s city and country. Its <a href="https://vercel.com/legal/privacy-policy" rel="noopener">privacy notice</a> explains more.</p>`,
      ],
      [
        'Videos',
        html`<p>Nothing is loaded from YouTube until you press play. Then YouTube, which belongs to Google, receives your IP address and may store information on your device. We use its privacy-enhanced player, which Google says does not use what you watch to personalise YouTube or adverts. <a href="https://policies.google.com/privacy" rel="noopener">Google’s privacy policy</a> applies.</p>`,
      ],
      [
        'Links to other sites',
        html`<p>Recipes, sources and photo credits lead to other websites, which have their own rules. They may be able to see that you came from Tastify, but not which page you were on.</p>`,
      ],
      [
        'Your rights',
        html`<p>Depending on where you live, you may have the right to ask what is held about you, to have it corrected or deleted, or to object to its use. You can also complain to your data protection regulator. Where the law asks for a reason to handle request records, ours is the legitimate interest of running a safe, working site.</p>`,
      ],
      [
        'Questions',
        html`<p><a href="${ISSUES}" rel="noopener">Ask on the project’s GitHub page</a>. You need a GitHub account, and anyone can read what is posted there, so please leave out personal details. If this notice changes, the new version and its date will appear here.</p>`,
      ],
    ],
  });

export const terms = () =>
  textPage({
    title: 'Terms of use',
    description: 'What to expect from Tastify, and what we ask of you.',
    lead: 'Tastify is a free, personal project for exploring food. By using it, you agree to these terms.',
    sections: [
      [
        'Allergies and diets',
        html`<p><strong>Always check the full recipe and the labels on your ingredients.</strong> Our dietary labels are only a guide. They come from reading a recipe’s ingredients, and they do not cover every allergy, brand or trace.</p>`,
      ],
      [
        'Cooking safely',
        html`<p>Some dishes use raw fish, shellfish or eggs. Lime and lemon juice do not kill germs as cooking does. Follow the food safety advice where you live, and take extra care if you are pregnant, unwell, or cooking for someone very young or old.</p>`,
      ],
      [
        'Recipes and links',
        html`<p>Recipes belong to the people who wrote them, and open on their websites. We choose links with care, but we do not run those sites. They can change or disappear, and their own terms apply. A link does not mean that its author supports Tastify.</p>`,
      ],
      [
        'Stories and facts',
        html`<p>We name our sources and say when an origin is disputed. We can still get things wrong. If you spot a mistake, <a href="${ISSUES}" rel="noopener">tell us on GitHub</a>.</p>`,
      ],
      [
        'Using the site fairly',
        html`<p>Please don’t try to break the site, overload it with automatic requests or get round its security. For reusing words and photos, see <a href="/copyright">Copyright</a>.</p>`,
      ],
      [
        'What we can’t promise',
        html`<p>The site is offered as it is. It may be changed, interrupted or closed at any time. As far as the law allows, we are not responsible for loss caused by relying on it or on the sites it links to. Nothing here takes away rights that the law gives you.</p>`,
      ],
      [
        'Changes',
        html`<p>If these terms change, the new version and its date will appear here.</p>`,
      ],
    ],
  });

export const copyright = () =>
  textPage({
    title: 'Copyright',
    description: 'Who owns the words, photos and recipes on Tastify, and how to report a problem.',
    lead: 'Much of what you see here was made by other people, and we want them to get the credit.',
    sections: [
      [
        'Photos',
        html`<p>Each photo belongs to its photographer or has been released by them for anyone to use. The <a href="/credits">photo credits</a> name every photographer and link to the original and its licence. We cropped the photos to fit. Where a licence asks for changes to be shared under the same terms, our cropped version is.</p>`,
      ],
      [
        'Recipes and videos',
        html`<p>These belong to their authors. We list the ingredients, describe the method briefly in our own words, and link to the original for the full recipe. Videos play from YouTube, where their owners put them.</p>`,
      ],
      [
        'Our own work',
        html`<p>The stories, descriptions and design are © 2026 Tastify. You are welcome to link to any page and to quote a short passage with a link back. Please ask before copying more. The code can be <a href="https://github.com/WTavasi/Tastify" rel="noopener">read on GitHub</a>, but it has no licence for reuse.</p>`,
      ],
      [
        'Typeface',
        html`<p>The words are set in Bricolage Grotesque, used under the <a href="/fonts/LICENSE.txt">SIL Open Font License</a>.</p>`,
      ],
      [
        'If something of yours is here',
        html`<p>If you think we have used your work wrongly, or credited it badly, <a href="${ISSUES}" rel="noopener">tell us on GitHub</a>. Say which page it is on, what the work is and where the original can be seen. Anyone can read what is posted there, so please leave out private details. We will look into it, and correct or remove whatever should not be here.</p>`,
      ],
    ],
  });
