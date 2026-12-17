export type StackTier = "build" | "learning";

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
  { name: "Node.js", iconKey: "node", tier: "build", usedFor: "Running JavaScript tooling and server-side application logic.", usedIn: "" },
  { name: "Express", iconKey: "express", tier: "build", usedFor: "Structuring small APIs and server routes.", usedIn: "" },
  { name: "SQL", iconKey: "sql", tier: "build", usedFor: "Modeling and querying structured application data.", usedIn: "" },
  { name: "PostgreSQL", iconKey: "postgresql", tier: "build", usedFor: "Working with relational data and application persistence.", usedIn: "" },
  { name: "Git", iconKey: "git", tier: "build", usedFor: "Tracking changes and managing project history.", usedIn: "This portfolio" },
  { name: "GitHub", iconKey: "github", tier: "build", usedFor: "Hosting source code and collaborating through pull requests.", usedIn: "This portfolio" },
  { name: "Figma", iconKey: "figma", tier: "build", usedFor: "Planning interfaces and translating visual ideas into responsive layouts.", usedIn: "This portfolio" },
  { name: "REST APIs", iconKey: "rest", tier: "build", usedFor: "Connecting interfaces to structured JSON services.", usedIn: "" },
  { name: "TypeScript", iconKey: "typescript", tier: "learning", usedFor: "Typing React and application logic for clearer, safer code.", usedIn: "This portfolio" },
  { name: "Next.js", iconKey: "next", tier: "learning", usedFor: "Learning full-stack React routing and rendering patterns.", usedIn: "" },
  { name: "Tailwind CSS", iconKey: "tailwind", tier: "learning", usedFor: "Learning utility-first responsive interface styling.", usedIn: "" },
];
