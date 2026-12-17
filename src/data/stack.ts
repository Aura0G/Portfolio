export type StackTier = "build" | "heading";

export type StackEntry = {
  name: string;
  iconKey: string;
  tier: StackTier;
  usedFor: string;
  usedIn: string;
};

export const stackEntries: StackEntry[] = [
  { name: "HTML", iconKey: "html", tier: "build", usedFor: "Structuring accessible portfolio and application content.", usedIn: "This portfolio" },
  { name: "CSS", iconKey: "css", tier: "build", usedFor: "Building responsive layouts, themes, spacing, and interaction states.", usedIn: "This portfolio" },
  { name: "JavaScript", iconKey: "javascript", tier: "build", usedFor: "Adding browser behavior and application logic.", usedIn: "This portfolio" },
  { name: "React", iconKey: "react", tier: "build", usedFor: "Building component-based interfaces and application state.", usedIn: "This portfolio" },
  { name: "Node.js", iconKey: "node", tier: "build", usedFor: "Purpose: run JavaScript server-side and support application tooling.", usedIn: "" },
  { name: "Express", iconKey: "express", tier: "build", usedFor: "Purpose: structure server routes and small APIs.", usedIn: "" },
  { name: "SQL", iconKey: "sql", tier: "build", usedFor: "Purpose: model and query structured application data.", usedIn: "" },
  { name: "PostgreSQL", iconKey: "postgresql", tier: "build", usedFor: "Purpose: store and query relational application data.", usedIn: "" },
  { name: "Git", iconKey: "git", tier: "build", usedFor: "Tracking changes and managing project history.", usedIn: "This portfolio" },
  { name: "GitHub", iconKey: "github", tier: "build", usedFor: "Hosting source code and collaborating through pull requests.", usedIn: "This portfolio" },
  { name: "Figma", iconKey: "figma", tier: "build", usedFor: "Planning interfaces and translating visual ideas into responsive layouts.", usedIn: "This portfolio" },
  { name: "REST APIs", iconKey: "rest", tier: "build", usedFor: "Purpose: connect interfaces to structured JSON services.", usedIn: "" },
  { name: "TypeScript", iconKey: "typescript", tier: "build", usedFor: "Purpose: add type-safe structure to React and application logic.", usedIn: "This portfolio" },
  { name: "Next.js", iconKey: "next", tier: "build", usedFor: "Purpose: learn full-stack React routing and rendering patterns.", usedIn: "" },
  { name: "Tailwind CSS", iconKey: "tailwind", tier: "build", usedFor: "Purpose: build responsive interfaces with utility-first styling.", usedIn: "" },
  { name: "WebGL", iconKey: "webgl", tier: "heading", usedFor: "Purpose: explore interactive 3D scenes and real-time graphics on the web.", usedIn: "" },
  { name: "Flutter", iconKey: "flutter", tier: "heading", usedFor: "Purpose: explore cross-platform application interfaces and shared UI logic.", usedIn: "" },
];
