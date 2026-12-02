import Link from "next/link";
import { ComponentDemo } from "@/components/component-demos";
import { Icon } from "@/components/icons";
import { pageMetadata } from "@/lib/seo";
import "@/components/component-documentation.css";
import "./guide.css";

export const metadata = pageMetadata(
  "/docs/skeuomorphism",
  "What is skeuomorphism? Interactive UI examples",
  "Learn what skeuomorphism means in UI design and try three interactive React examples: raised buttons, a rotary knob, and a section dock.",
);

const examples = [
  {
    id: "raised-buttons",
    slug: "button",
    title: "Raised buttons signal what you can press",
    description: "A bright upper edge and a darker base make the button look raised. As it moves down, the change in depth confirms the press.",
    instruction: "Press Save changes and watch the button face and its shadow. The demo counts each press.",
    link: "Install the Button",
  },
  {
    id: "rotary-knob",
    slug: "rotary-knob",
    title: "A rotary knob shows position at a glance",
    description: "A marker on the dial shows where the control sits in its range. The numeric readout gives you the precise value.",
    instruction: "Turn the knob, or focus it and press the arrow keys. Watch the marker and the percentage move together.",
    link: "Install the Rotary Knob",
  },
  {
    id: "section-dock",
    slug: "section-dock",
    title: "A recessed dock groups navigation keys",
    description: "The tray sits below the keys, giving them a shared boundary. The selected key changes color so you can tell where you are.",
    instruction: "Select Projects, then switch between the vertical and horizontal layouts. The selection stays with you.",
    link: "Install the Section Dock",
  },
];

export default function SkeuomorphismGuide() {
  return (
    <main id="docs-workspace" className="docs-workspace component-documentation skeuomorphism-guide">
      <header id="overview" className="doc-component-heading">
        <h1>What is skeuomorphism?</h1>
        <p>
          Skeuomorphism is a design approach that borrows cues from physical objects.
          A digital button can look raised, a dial can turn like a volume knob,
          and a recessed tray can group navigation keys.
        </p>
      </header>

      {examples.map((example) => (
        <section key={example.id} id={example.id} className="doc-section">
          <h2>{example.title}</h2>
          <p>{example.description}</p>
          <p><strong>Try it.</strong> {example.instruction}</p>
          <div
            className={`doc-live-preview preview-${example.slug}`}
            role="group"
            aria-label={`${example.title} demo`}
          >
            <ComponentDemo slug={example.slug} />
          </div>
          <Link className="text-link guide-install" href={`/docs/${example.slug}#installation`}>
            {example.link} <Icon name="arrow" size={14} />
          </Link>
        </section>
      ))}

      <section id="when-to-use-it" className="doc-section">
        <h2>When does skeuomorphism help?</h2>
        <p>
          Use depth where it explains an action or state. A raised edge can make
          a primary action easier to spot, and an inset surface can distinguish a
          display from the controls around it.
        </p>
        <p>
          Pair those cues with clear labels, visible keyboard focus, and readable
          contrast. The physical metaphor should make a control easier to use.
        </p>
      </section>
    </main>
  );
}
