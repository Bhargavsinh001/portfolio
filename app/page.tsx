import { Experience } from "@/components/Experience";
import { portfolio, CONTACT_INDEX } from "@/data/portfolio";

/**
 * Server-rendered outline for search engines, screen readers and no-JS readers.
 * The visual experience itself lives in <Experience /> (client component).
 */
function TextOutline() {
  return (
    <section className="sr-only" aria-label="Career in text">
      <h2>
        {portfolio.name}, {portfolio.role.toLowerCase()}
      </h2>
      <p>
        {portfolio.roleLead} {portfolio.roleEmphasis} {portfolio.introNote}
      </p>
      {portfolio.chapters.map((chapter) => (
        <article key={chapter.id}>
          <h3>
            {chapter.place}, {chapter.years}
          </h3>
          <p>{chapter.role}</p>
          <p>{chapter.about}</p>
          <p>
            {chapter.work}
            {chapter.extra ? ` ${chapter.extra}` : ""}
          </p>
          {chapter.team ? <p>Team: {chapter.team}</p> : null}
          <ul>
            {chapter.did.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>Stack: {chapter.stack.join(", ")}</p>
          {chapter.links?.map((link) => (
            <div key={link.label}>
              <h4>
                {link.href ? (
                  <a href={link.href} tabIndex={-1}>
                    {link.label}
                  </a>
                ) : (
                  link.label
                )}
              </h4>
              <p>{link.note}</p>
              {link.case ? (
                <div>
                  <p>
                    {link.case.year}. {link.case.role}
                  </p>
                  {link.case.story.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                  <p>Stack: {link.case.stack.join(", ")}</p>
                </div>
              ) : null}
            </div>
          ))}
        </article>
      ))}
      <h3>Contact</h3>
      <p>{portfolio.contactThesis}</p>
      <ul>
        <li>
          <a href={`mailto:${portfolio.email}`} tabIndex={-1}>
            {portfolio.emailDisplay}
          </a>
        </li>
        {portfolio.socials
          .filter((social) => social.key !== "email")
          .map((social) => (
            <li key={social.key}>
              <a href={social.href} tabIndex={-1}>
                {social.label}
              </a>
            </li>
          ))}
      </ul>
      <p>Timeline stops: {CONTACT_INDEX + portfolio.chapters.length + 1}</p>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Experience />
      <TextOutline />
    </>
  );
}
