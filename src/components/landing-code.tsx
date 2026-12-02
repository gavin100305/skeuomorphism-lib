"use client";

import { useState } from "react";
import Link from "next/link";
import { siteUrl } from "@/lib/seo";
import nativeDependencies from "../../mobile/runtime-dependencies.json";
import { CodeBlock } from "./code-block";
import { Icon } from "./icons";
import { SkeuoTabs } from "./skeuomorphic/skeuo-tabs";
import "./landing-code.css";

const quickstarts = [
  {
    value: "web",
    label: "React web",
    prerequisite: "Run in a React project configured for shadcn.",
    command: `npx shadcn@4.22.1 add ${siteUrl}/r/skeuo-button.json`,
    example: `import { SkeuoButton } from "@/components/ui/skeuo-button";

// In your component
<SkeuoButton variant="primary">Save changes</SkeuoButton>`,
    guide: "/docs#getting-started",
    guideLabel: "Web setup guide",
  },
  {
    value: "native",
    label: "React Native",
    prerequisite: "Run in an Expo project set up with React Native Reusables and NativeWind.",
    command: `npx expo install ${nativeDependencies.button.join(" ")}
npx --yes --package=shadcn@4.22.1 -- shadcn add ${siteUrl}/r/native/button.json`,
    example: `import { SkeuoButton } from "@/components/ui/skeuo-native/skeuo-button";

// In your component
<SkeuoButton variant="accent">Save changes</SkeuoButton>`,
    guide: "/docs/mobile/button#installation",
    guideLabel: "Expo setup guide",
  },
];

const platforms = quickstarts.map(({ value, label, prerequisite, command, example, guide, guideLabel }) => ({
  value,
  label,
  content: (
    <div className="quickstart-content" key={value}>
      <p className="quickstart-prerequisite">{prerequisite}</p>
      <CodeBlock name={value === "native" ? "Install in Expo" : "Install on web"} code={command} />
      <CodeBlock name="Button example" code={example} />
      <Link href={guide} className="text-link">{guideLabel} <Icon name="diagonal" size={15} /></Link>
    </div>
  ),
}));

export function LandingGettingStarted() {
  const [platform, setPlatform] = useState("web");

  return (
    <section id="getting-started" className="section-shell landing-quickstart" aria-labelledby="landing-quickstart-title">
      <div className="quickstart-intro">
        <h2 id="landing-quickstart-title">Getting started</h2>
        <p>Add a tactile button to your project. The registry copies the source into your app so you can edit it there.</p>
      </div>
      <div className="quickstart-panel">
        <SkeuoTabs items={platforms} value={platform} onValueChange={setPlatform} label="Installation platform" />
      </div>
    </section>
  );
}
