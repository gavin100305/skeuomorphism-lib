export type ComponentGuide = { example: string; notes: string };
export const componentGuides: Record<string, ComponentGuide> = {
  "receipt-printer": {
    example: "import { SkeuoReceiptPrinter } from \"@/components/ui/skeuo-receipt-printer\";\n\nexport function Example() {\n  return (\n    <SkeuoReceiptPrinter label=\"Corner Store receipt printer\" autoPrint>\n      <p><strong>Corner Store</strong></p>\n      <hr />\n      <dl>\n        <dt>Coffee</dt><dd>$4.00</dd>\n        <dt>Toast</dt><dd>$6.00</dd>\n        <dt>Total</dt><dd>$10.00</dd>\n      </dl>\n    </SkeuoReceiptPrinter>\n  );\n}",
    notes: "Pass receipt markup as children. Set autoPrint to print on mount, or change it from false to true to trigger another print from code. If a receipt is still attached, the printer waits until it is torn off. Pull the paper down or sideways to tear it across the cutter. Keep holding to move the loose receipt, then let go to drop it out of view. You can also use Tear off with the keyboard. Omit autoPrint for a manual-only printer. Set sound to enable feed, rustle, and tear sounds. Browsers may block sound on automatic prints until the user interacts with the page.",
  },
  "button": {
    "example": "\"use client\";\n\nimport { SkeuoButton } from \"@/components/ui/skeuo-button\";\n\nexport function Example() {\n  return (\n    <SkeuoButton variant=\"primary\" onClick={() => console.log(\"Saved\")}>\n      Save changes\n    </SkeuoButton>\n  );\n}",
    "notes": "Use variant=\"primary\" for the accent treatment; size and square control dimensions. Native button props are forwarded. Use type=\"submit\" inside a form when appropriate."
  },
  "theme-button": {
    "example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoThemeButton } from \"@/components/ui/skeuo-theme-button\";\n\nexport function Example() {\n  const [theme, setTheme] = useState<\"light\" | \"dark\">(\"light\");\n  return (\n    <div data-theme={theme}>\n      <SkeuoThemeButton theme={theme} onThemeChange={setTheme} />\n      <p>This scope follows the selected theme.</p>\n    </div>\n  );\n}",
    "notes": "This is a controlled button. Your app owns theme persistence and document classes. The example applies a local data-theme scope; connect onThemeChange to your existing theme controller for a site-wide change. variant=\"round\" changes the shape; lightIcon and darkIcon replace the built-in icons."
  },
  "keyboard-button": {
    "example": "import { SkeuoKeyButton } from \"@/components/ui/skeuo-key-button\";\n\nexport function Example() {\n  return (\n    <SkeuoKeyButton tone=\"accent\" icon={<span aria-hidden=\"true\">R</span>}>\n      React\n    </SkeuoKeyButton>\n  );\n}",
    "notes": "tone=\"accent\" follows the theme tokens; \"neutral\" and \"cobalt\" are alternatives. Supply your own icon ReactNode or omit it. No technology logos are downloaded."
  },
  "switch": {
    "example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoSwitch } from \"@/components/ui/skeuo-switch\";\n\nexport function Example() {\n  const [enabled, setEnabled] = useState(false);\n  return (\n    <SkeuoSwitch checked={enabled} onCheckedChange={setEnabled}\n      aria-label=\"Enable notifications\" />\n  );\n}",
    "notes": "Keep checked in your application state. Supply an accessible name and pass disabled to prevent interaction. No storage or preferences are managed by the switch."
  },
  "checkbox": {
    example: `"use client";

import { useState } from "react";
import { SkeuoCheckbox } from "@/components/ui/skeuo-checkbox";

export function Example() {
  const [checked, setChecked] = useState(true);
  return <SkeuoCheckbox label="Include a weekly summary" name="summary"
    checked={checked} onCheckedChange={setChecked} />;
}
`,
    notes: "Supply the visible label and control checked in your application. Native input attributes such as name, value, required, and disabled are forwarded. An enabled SkeuoSoundProvider can play a click when the user flips the tile."
  },
  "radio-group": {
    example: `"use client";

import { useState } from "react";
import { SkeuoRadioGroup } from "@/components/ui/skeuo-radio-group";

export function Example() {
  const [frequency, setFrequency] = useState("weekly");
  return <SkeuoRadioGroup label="Frequency" name="frequency"
    value={frequency} onValueChange={setFrequency} options={[
      { value: "daily", label: "Daily" },
      { value: "weekly", label: "Weekly" },
      { value: "monthly", label: "Monthly" },
    ]} />;
}
`,
    notes: "Give each option a unique value and a label. Provide a name to submit the selected value with a form. Set disabled on individual options or on the whole group. An enabled SkeuoSoundProvider can play a tick when the user selects a different option."
  },
  "input": {
    "example": "import { SkeuoInput } from \"@/components/ui/skeuo-input\";\n\nexport function Example() {\n  return (\n    <label>Email address\n      <SkeuoInput type=\"email\" name=\"email\" placeholder=\"you@example.com\" />\n    </label>\n  );\n}",
    "notes": "All native input props are supported. Connect labels and helper text using id, htmlFor, and aria-describedby. Set aria-invalid when your own validation finds an error."
  },
  "textarea": {
    "example": "import { SkeuoTextarea } from \"@/components/ui/skeuo-input\";\n\nexport function Example() {\n  return (\n    <label>Message\n      <SkeuoTextarea name=\"message\" rows={4} placeholder=\"Your message\" />\n    </label>\n  );\n}",
    "notes": "Input and textarea share one registry item and stylesheet. rows sets the initial height; native textarea props are forwarded."
  },
  "slider": {
    "example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoSlider } from \"@/components/ui/skeuo-slider\";\n\nexport function Example() {\n  const [volume, setVolume] = useState(50);\n  return (\n    <SkeuoSlider value={volume} onValueChange={setVolume}\n      min={0} max={100} step={5} aria-label=\"Volume\" />\n  );\n}",
    "notes": "The slider is controlled. Set min, max, and step for your range; use aria-valuetext when the numeric value needs a unit or human-readable meaning."
  },
  "section-dock": {
    "example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoSectionDock } from \"@/components/ui/skeuo-section-dock\";\n\nexport function Example() {\n  const [section, setSection] = useState(\"home\");\n  return (\n    <SkeuoSectionDock value={section} onValueChange={setSection}\n      orientation=\"horizontal\" items={[\n        { value: \"home\", label: \"Home\", icon: <span aria-hidden=\"true\">H</span> },\n        { value: \"work\", label: \"Work\", icon: <span aria-hidden=\"true\">W</span> },\n      ]} />\n  );\n}",
    "notes": "Use vertical or horizontal orientation. Supply labeled icons and a value matching an item. onValueChange only reports the selected value: your app owns scrolling or navigation."
  },
  "tabs": {
    "example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoTabs } from \"@/components/ui/skeuo-tabs\";\n\nexport function Example() {\n  const [tab, setTab] = useState(\"design\");\n  return (\n    <SkeuoTabs value={tab} onValueChange={setTab} label=\"Workflow\"\n      appearance=\"keys\" colorMode=\"alternating\" items={[\n        { value: \"design\", label: \"Design\", content: <p>Plan your interface.</p> },\n        { value: \"build\", label: \"Build\", content: <p>Build your interface.</p> },\n      ]} />\n  );\n}",
    "notes": "appearance=\"segmented\" is the default. Use \"keys\" for mechanical buttons and colorMode=\"alternating\" for alternate key colors. Each item needs a unique value; disabled items are skipped by keyboard navigation."
  },
  "surface": {
    "example": "import { SkeuoSurface } from \"@/components/ui/skeuo-surface\";\n\nexport function Example() {\n  return (\n    <SkeuoSurface variant=\"recessed\">\n      <h2>Your content</h2>\n      <p>Compose your own interface here.</p>\n    </SkeuoSurface>\n  );\n}",
    "notes": "Use raised or recessed. Pass className and native div attributes to compose your own layout. A surface has no interaction or semantics beyond its div."
  },
  "project-card": {
    "example": "\"use client\";\n\nimport { SkeuoProjectCard } from \"@/components/ui/skeuo-project-card\";\n\nexport function Example() {\n  return (\n    <SkeuoProjectCard title=\"Landscape study\" number=\"01\"\n      image=\"/images/landscape.jpg\" imageAlt=\"Mountains reflected in a lake\"\n      onOpen={() => console.log(\"Open project details\")} />\n  );\n}",
    "notes": "Add your own image file at the example path or replace its URL. Without onOpen the card is an article; with onOpen it is a button. children can replace the image area."
  },
  "id-card": {
    "example": "import { SkeuoIDCard } from \"@/components/ui/skeuo-id-card\";\n\nexport function Example() {\n  return (\n    <SkeuoIDCard name=\"Alex Morgan\" role=\"Designer\" code=\"AM / 01\"\n      heading=\"MEMBER ACCESS\"\n      portrait={<img src=\"/images/portrait.jpg\" alt=\"Alex Morgan\" />} />\n  );\n}",
    "notes": "Replace the example portrait path with your own asset, or pass any ReactNode as portrait. Name, role, heading, and code are replaceable; no portfolio art is installed."
  },
  "contribution-calendar": {
    "example": "import { SkeuoContributionCalendar } from \"@/components/ui/skeuo-contribution-calendar\";\n\nexport function Example() {\n  return (\n    <SkeuoContributionCalendar days={[\n      { date: \"2026-01-01\", count: 4, level: 2 },\n      { date: \"2026-01-02\", count: 8, level: 4 },\n      { date: \"2026-01-03\", count: 0, level: 0 },\n    ]} />\n  );\n}",
    "notes": "Supply date strings as YYYY-MM-DD, nonnegative counts, and levels from 0 to 4. Use mobile={true} for the compact presentation. Fetch and normalize GitHub data in your application; no API request or credentials are bundled."
  },
  "contact-form": {
    "example": "\"use client\";\n\nimport { SkeuoContactForm } from \"@/components/ui/skeuo-contact-form\";\n\nexport function Example() {\n  return (\n    <SkeuoContactForm onSend={async (values) => {\n      const response = await fetch(\"/api/contact\", {\n        method: \"POST\",\n        headers: { \"Content-Type\": \"application/json\" },\n        body: JSON.stringify(values),\n      });\n      if (!response.ok) throw new Error(\"Send failed\");\n    }} />\n  );\n}",
    "notes": "Implement /api/contact or replace the callback with your own service. Resolve onSend only when delivery succeeds; throw on failure. Keep credentials on your server. The labels prop replaces field labels, placeholders, buttons, and feedback messages."
  },
  "experience-tabs": {
    "example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoExperienceTabs } from \"@/components/ui/skeuo-experience-tabs\";\n\nexport function Example() {\n  const [active, setActive] = useState(\"studio\");\n  return (\n    <SkeuoExperienceTabs value={active} onValueChange={setActive}\n      colorMode=\"alternating\" items={[\n        { id: \"studio\", label: \"Studio\", role: \"Product Designer\",\n          period: \"2024–present\", description: \"Designing useful interfaces.\",\n          technologies: [\"React\", \"Figma\"] },\n        { id: \"product\", label: \"Product\", role: \"Frontend Developer\",\n          period: \"2022–2024\", description: \"Building accessible products.\",\n          technologies: [\"TypeScript\", \"CSS\"] },\n      ]} />\n  );\n}",
    "notes": "Supply unique record IDs matching the selected value. Replace role, period, description, and technologies with your own data. colorMode=\"alternating\" varies the key colors; \"same\" is the default."
  },
  "rotary-knob": {"example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoRotaryKnob } from \"@/components/ui/skeuo-rotary-knob\";\n\nexport function Example() {\n  const [value, setValue] = useState(68);\n  return <SkeuoRotaryKnob label=\"Volume\" value={value} onValueChange={setValue} formatValue={(value) => `${value}%`} />;\n}", "notes": "Use min, max, and step to define the range. Set formatValue to show units or customize how the readout is displayed. To play a tactile tick, wrap the knob in an enabled SkeuoSoundProvider with an onKnobSound callback. The knob falls back to onTurnSound when no dedicated callback is supplied. The site preview uses the interface sound toggle."},
  "stepper": {"example": "\"use client\";\n\nimport { useState } from \"react\";\nimport { SkeuoStepper } from \"@/components/ui/skeuo-stepper\";\n\nexport function Example() {\n  const [value, setValue] = useState(3);\n  return <SkeuoStepper label=\"Quantity\" value={value} onValueChange={setValue} />;\n}", "notes": "Use min, max, and step to define the range. Set formatValue to show units or customize how the readout is displayed."},
  "progress-rings": {"example": "import { SkeuoProgressRings } from \"@/components/ui/skeuo-progress-rings\";\n\nexport function DailyGoals() {\n  return (\n    <SkeuoProgressRings\n      items={[\n        { id: \"focus\", label: \"Focus time\", value: 45, max: 60, unit: \"min\" },\n        { id: \"movement\", label: \"Movement\", value: 4, max: 8, unit: \"km\" },\n        { id: \"reading\", label: \"Reading\", value: 18, max: 30, unit: \"pages\" },\n      ]}\n    />\n  );\n}", "notes": "Each goal needs a unique id, a label, a value, and a positive max. Pass a unit or a CSS color per goal. Arc lengths are capped at 100% while the legend retains the original value. Set animate to false to skip the entry sweep."},
  "focus-timer": {
    "example": "import { SkeuoFocusTimer } from \"@/components/ui/skeuo-focus-timer\";\n\nexport function Example() {\n  return (\n    <SkeuoFocusTimer duration={25 * 60} heading=\"FOCUS SESSION\"\n      badge=\"01\" labels={{ start: \"Begin\", pause: \"Pause\", reset: \"Reset\" }} />\n  );\n}",
    "notes": "duration is the starting time in seconds, clamped to 1–60 minutes. Drag the rim clockwise to increase the duration or anticlockwise to decrease it in one-minute steps. Adjusting pauses the countdown; Start begins the new duration and Reset restores the last selected duration. Arrow keys adjust by one minute, Page Up/Down by five; Home/End select the limits. Replace heading, badge, and labels (including adjust and hint). The rim is silent by default. Wrap it in an enabled SkeuoSoundProvider with onTurnSound to supply your own detent audio; the timer installation includes that module. See Sound Provider for a complete opt-in example. To apply a new starting duration after mount, remount the timer with a different React key."
  },
  "vinyl-player": {
    example: `import { SkeuoVinylPlayer } from "@/components/ui/skeuo-vinyl-player";

export function ListeningRoom() {
  return (
    <SkeuoVinylPlayer tracks={[
      { id: "side-a", title: "Window Light", src: "/audio/window-light.mp3" },
      { id: "side-b", title: "Low Orbit", src: "/audio/low-orbit.mp3", labelColor: "#4d637b" },
    ]} />
  );
}
`,
    notes: "Each track needs a unique id, a title, and a browser-playable audio URL. Artist and labelColor are optional. With several tracks, choose a record from the rack or use the transport buttons. The deck advances when a track ends and stops at the end of the playlist. Supply your own audio when installing the component."
  },
  "testimonial-carousel": {
    "example": "import { SkeuoTestimonialCarousel } from \"@/components/ui/skeuo-testimonial-carousel\";\n\nexport function Example() {\n  return (\n    <SkeuoTestimonialCarousel label=\"Customer feedback\" items={[\n      { id: \"one\", quote: \"Replace this with real customer feedback.\",\n        author: \"Customer name\", role: \"Designer\", initials: \"CN\" },\n      { id: \"two\", quote: \"Another customer quote belongs here.\",\n        author: \"Another customer\", role: \"Developer\", initials: \"AC\" },\n    ]} />\n  );\n}",
    "notes": "Supply real, approved quotes with unique IDs. Hover and focus pause movement; reduced motion shows a static horizontal list. All content and attribution belong to the caller."
  },
  "photo-carousel": {
    "example": "import { SkeuoPhotoCarousel } from \"@/components/ui/skeuo-photo-carousel\";\n\nexport function Example() {\n  return (\n    <SkeuoPhotoCarousel label=\"Travel photographs\" autoPlay={false} items={[\n      { id: \"lake\", image: \"/images/lake.jpg\", imageAlt: \"A mountain lake\",\n        title: \"Quiet mornings\", label: \"01\", meta: \"2026\",\n        eyebrow: \"FIELD NOTES\", subtitle: \"A moment of stillness\",\n        description: \"A short story about this photograph.\" },\n      { id: \"city\", image: \"/images/city.jpg\", imageAlt: \"City architecture\",\n        title: \"New perspectives\", label: \"02\" },\n    ]} />\n  );\n}",
    "notes": "Add your own photos at the example paths or replace the URLs. Each item needs a unique ID, image, imageAlt, title, and label. Optional fields populate the detail dialog. autoPlay defaults to true; set it to false to disable automatic advancement."
  },
  "provider": {
    "example": "import { SkeuoProvider } from \"@/components/ui/skeuo-provider\";\nimport { SkeuoButton } from \"@/components/ui/skeuo-button\";\n\nexport function Example() {\n  return (\n    <SkeuoProvider theme=\"dark\" fontFamily=\"system-ui, sans-serif\"\n      style={{ \"--primary\": \"#365e50\", \"--primary-foreground\": \"#ffffff\" }}>\n      <SkeuoButton variant=\"primary\">Save</SkeuoButton>\n    </SkeuoProvider>\n  );\n}",
    "notes": "The provider is optional. Install the button separately for this example. Use standard semantic CSS tokens globally on :root/.dark, or supply them through the typed style prop for a local palette. Complete CSS colors (hex, rgb(), hsl(), oklch()) are supported. Highlights and depth derive from the palette. Explicit --sk-* overrides take precedence for fine control. The provider never writes document classes or storage. Its wrapper uses display: contents; put layout styles on a surrounding element."
  },
  "sound-provider": {
    "example": "\"use client\";\nimport { useRef, useState } from \"react\";\nimport { SkeuoSoundProvider } from \"@/components/ui/skeuo-sound-provider\";\nimport { SkeuoFocusTimer } from \"@/components/ui/skeuo-focus-timer\";\n\nexport function Example() {\n  const [soundEnabled, setSoundEnabled] = useState(false);\n  const samples = useRef<Partial<Record<\"click\" | \"turn\", HTMLAudioElement>>>({});\n\n  function play(kind: \"click\" | \"turn\") {\n    // Replace these paths with short audio files you supply.\n    const audio = samples.current[kind] ??= new Audio(`/sounds/${kind}.wav`);\n    audio.volume = kind === \"turn\" ? 0.25 : 0.5;\n    audio.currentTime = 0;\n    return audio.play().catch(() => {});\n  }\n\n  return (\n    <>\n      <button onClick={() => setSoundEnabled(value => !value)}\n        aria-pressed={soundEnabled}>\n        Sound {soundEnabled ? \"on\" : \"off\"}\n      </button>\n      <SkeuoSoundProvider enabled={soundEnabled}\n        onSound={phase => { if (phase === \"down\") void play(\"click\"); }}\n        onTurnSound={() => play(\"turn\")}>\n        <SkeuoFocusTimer duration={25 * 60} />\n      </SkeuoSoundProvider>\n    </>\n  );\n}",
    "notes": "Install skeuo-focus-timer separately for this example; it includes the button and sound-provider module. Supply your own short click.wav and turn.wav files or replace the playback callbacks. enabled defaults to false and should follow a user-controlled preference. onSound receives down/up phases and an activation index. onTurnSound receives clockwise/anticlockwise and a tick index; it fires only on duration changes, at most once every 80 ms, with no queued replay. Pointer, touch, and keyboard adjustments share the same behavior. No tick occurs at the limits, on countdown, or on Reset. Omit onTurnSound for a silent rim. Checkbox and radio changes can use onSelectionSound for a distinct cue and otherwise use the down phase of onSound. No audio assets, network requests, global listeners, or storage settings are installed. data-sk-sound=\"off\" opts a button out; an inner disabled provider mutes its scope. Playback failures do not prevent timer adjustment."
  }
};
