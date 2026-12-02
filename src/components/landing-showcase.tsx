import Link from "next/link";
import { templatePath } from "@/data/templates";
import { Icon } from "./icons";
import { TemplateThumbnail } from "./templates/template-thumbnail";
import "./landing-showcase.css";

const glide = { kind: "landing", slug: "glide" } as const;
const blocks = [
  { name: "Photo carousel", slug: "photo-carousel", icon: "layers", description: "Show a collection as a browsable photo stack." },
  { name: "Contact form", slug: "contact-form", icon: "mail", description: "Give visitors a clear way to get in touch." },
];

export function LandingBlocks() {
  return (
    <section id="blocks" className="section-shell landing-blocks" aria-labelledby="landing-blocks-title">
      <header className="landing-blocks-intro">
        <div>
          <h2 id="landing-blocks-title">Blocks and templates</h2>
          <p>See how tactile components work together in a section or across a whole page.</p>
        </div>
        <Link href="/docs#blocks" className="text-link">Browse blocks <Icon name="arrow" size={16} /></Link>
      </header>

      <article className="landing-blocks-feature" aria-labelledby="landing-blocks-feature-title">
        <div className="landing-blocks-display">
          <div className="landing-blocks-screen">
            <TemplateThumbnail name={glide.slug} />
          </div>
        </div>
        <div className="landing-blocks-feature-copy">
          <h3 id="landing-blocks-feature-title">Glide</h3>
          <p>A product landing page with a tactile feature grid, testimonials, and an FAQ.</p>
          <Link className="tactile primary" href={templatePath(glide)}>
            Explore Glide <Icon name="diagonal" size={16} />
          </Link>
          <Link className="text-link" href="/templates">All templates <Icon name="arrow" size={16} /></Link>
        </div>
      </article>

      <ul className="landing-blocks-index" aria-label="Individual blocks">
        {blocks.map(({ name, slug, icon, description }) => (
          <li key={slug}>
            <Link href={`/docs/${slug}`}>
              <span className="landing-blocks-icon"><Icon name={icon} size={19} /></span>
              <span><strong>{name}</strong><span className="landing-blocks-description">{description}</span></span>
              <Icon name="diagonal" size={16} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
