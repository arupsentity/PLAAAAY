import { Link } from '../router';
import { SITE } from '../config/site';
import { GAMES } from '../games/catalog';
import { CATEGORIES, categoryPath } from '../games/categories';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { LogoMark } from '../components/Logo';

const UPDATED = '5 December 2026';

export function About() {
  return (
    <div className="wrap page">
      <Breadcrumbs items={[['Home', '/'], ['About', null]]} />
      <article className="prose prose-wide">
        <h1>About {SITE.name}</h1>
        <p className="lede">
          {SITE.name} is a free browser games destination. Open a page, press Play, and you are in — no downloads, no app store, no account and no personal details.
        </p>
        <h2>What you will find here</h2>
        <p>
          There are {GAMES.length} original games across ten categories:{' '}
          {CATEGORIES.map((c, i) => (
            <span key={c.slug}>
              <Link to={categoryPath(c.slug)}>{c.name.toLowerCase()}</Link>
              {i < CATEGORIES.length - 2 ? ', ' : i === CATEGORIES.length - 2 ? ' and ' : '.'}
            </span>
          ))}{' '}
          Most games take between one and five minutes, and every one has its own page explaining how to play, how scoring works and how to improve.
        </p>
        <h2>How the games are made</h2>
        <p>
          Every game is built specifically for {SITE.name} using standard web technology. Puzzles and questions are generated fresh each time you play and are checked in code, so sliding puzzles are always solvable, maths answers are always correct, and multiple-choice
          questions have exactly one right answer. Some games use familiar mechanics — snake, matching pairs, four in a row — but the designs, names and code are our own.
        </p>
        <h2>Your scores</h2>
        <p>
          Best scores are saved in your browser’s local storage on your device. They are never uploaded, which means there are no global leaderboards and nobody else can see your results. Clearing your browser data resets them.
        </p>
        <h2>How {SITE.name} is funded</h2>
        <p>
          {SITE.name} is free to play and may be supported by advertising. Adverts are always labelled, kept separate from game controls and never placed inside the area where you play. See the <Link to="/privacy/">Privacy Policy</Link> for how advertising may use
          cookies.
        </p>
        <h2>Accessibility</h2>
        <p>
          We aim to make games playable with touch, mouse and keyboard, with readable text and large tap targets. Some games rely on colour or fast reactions by design; where possible we pair colours with shapes or labels. If something does not work for you, we want to know.
        </p>
        <h2>Contact</h2>
        <p>
          Questions, bug reports or ideas: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </p>
        <div className="about-mark">
          <LogoMark size={56} uid="about" />
          <span>{SITE.tagline}</span>
        </div>
      </article>
    </div>
  );
}

export function Privacy() {
  return (
    <div className="wrap page">
      <Breadcrumbs items={[['Home', '/'], ['Privacy Policy', null]]} />
      <article className="prose prose-wide">
        <h1>Privacy Policy</h1>
        <p className="g-updated">Last updated: {UPDATED}</p>
        <p className="lede">
          {SITE.name} is designed to work without collecting personal information. This page explains what happens to data when you use the site. It is written in plain language; if anything is unclear, contact us at{' '}
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </p>
        <h2>No accounts, no forms</h2>
        <p>You do not need to register or sign in, and the site has no forms that collect your name, email address or other personal details.</p>
        <h2>Data stored on your device</h2>
        <p>
          To remember your best scores and the games you played recently, {SITE.name} stores small pieces of data in your browser’s local storage (keys beginning with <code>plaaaay:</code>). This data stays on your device, is not sent to us and can be deleted at any time by
          clearing your browser’s site data.
        </p>
        <h2>Server logs</h2>
        <p>
          Like almost every website, our hosting provider may automatically record technical information when pages are requested — such as IP address, browser type, the page requested and the time — for security and to keep the service running. We do not use these logs to
          identify individual visitors.
        </p>
        <h2>Advertising</h2>
        <p>
          {SITE.name} may show adverts provided by Google AdSense. If advertising is enabled, Google and its partners may use cookies or similar technologies to serve and measure adverts, which can include personalised adverts based on your visits to this and other websites.
          You can learn more and manage personalisation at{' '}
          <a href="https://policies.google.com/technologies/ads" rel="noopener noreferrer" target="_blank">
            policies.google.com/technologies/ads
          </a>{' '}
          and{' '}
          <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">
            adssettings.google.com
          </a>
          . Where required by law, we will ask for your consent before personalised advertising cookies are used.
        </p>
        <h2>Analytics</h2>
        <p>
          We may use a privacy-conscious analytics service to understand which pages and games are used, so we can improve the site. If analytics is enabled, it may set cookies and collect information such as pages visited and device type. It is not used to identify you
          personally, and consent will be requested where required.
        </p>
        <h2>Children</h2>
        <p>
          The games are suitable for a general audience. {SITE.name} does not knowingly collect personal information from children. Because no account or form exists, the site does not ask for any personal information from anyone.
        </p>
        <h2>Your choices</h2>
        <ul>
          <li>Clear local storage or site data in your browser settings to remove saved scores.</li>
          <li>Use your browser’s cookie controls or Google’s ad settings to limit advertising cookies.</li>
          <li>Use browser extensions or settings that block analytics if you prefer.</li>
        </ul>
        <h2>Changes</h2>
        <p>If we change how data is handled, we will update this page and the date above.</p>
      </article>
    </div>
  );
}

export function Terms() {
  return (
    <div className="wrap page">
      <Breadcrumbs items={[['Home', '/'], ['Terms and Conditions', null]]} />
      <article className="prose prose-wide">
        <h1>Terms and Conditions</h1>
        <p className="g-updated">Last updated: {UPDATED}</p>
        <p className="lede">By using {SITE.name} you agree to these terms. Please read them — they are short.</p>
        <h2>Using the site</h2>
        <p>
          {SITE.name} provides free games that run in your web browser for personal, non-commercial entertainment. You may play as much as you like. Please do not attempt to disrupt the site, scrape it at a scale that affects other visitors, or use automated means to interact
          with adverts.
        </p>
        <h2>Intellectual property</h2>
        <p>
          The {SITE.name} name, logo, game designs, artwork, text and code are owned by {SITE.name} unless stated otherwise. You may link to any page and share your scores. You may not copy, republish or redistribute the games or site content without permission.
        </p>
        <h2>Advertising</h2>
        <p>The site may display third-party adverts. We are not responsible for the content of third-party adverts or the websites they link to. Never click an advert unless you are genuinely interested in it.</p>
        <h2>Scores</h2>
        <p>Scores are stored only on your device, may be lost if you clear your browser data, and have no monetary or prize value.</p>
        <h2>Health note</h2>
        <p>
          Some games use fast movement, flashing colour changes or time pressure. If you have photosensitive epilepsy or feel unwell while playing, stop and take a break. Games are for entertainment only and are not medical, psychological or educational assessments.
        </p>
        <h2>No warranty</h2>
        <p>
          The site is provided “as is”. We work to keep games working and accurate but cannot guarantee the site will always be available or error-free. To the extent permitted by law, we are not liable for any loss arising from use of the site.
        </p>
        <h2>Changes</h2>
        <p>We may update these terms from time to time. The date above shows the latest version.</p>
        <h2>Contact</h2>
        <p>
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
        </p>
      </article>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="wrap page notfound">
      <p className="nf-code" aria-hidden="true">
        4<span>0</span>4
      </p>
      <h1>This level doesn’t exist.</h1>
      <p className="lede">The page you were looking for has moved or never existed. Plenty of real games are waiting, though.</p>
      <div className="hero-cta center">
        <Link to="/games/" className="btn btn-play btn-lg">
          Browse all games
        </Link>
        <Link to="/" className="btn btn-ghost btn-lg">
          Home
        </Link>
      </div>
    </div>
  );
}
