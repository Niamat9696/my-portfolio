export type ProjectStatus = "live" | "in-development" | "archived" | "concept";

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  slug: string;
  title: string;
  /** `null` when not yet confirmed. */
  category: string | null;
  shortDescription: string | null;
  description: string | null;
  role: string | null;
  /** Hero/card image. `null` falls back to an abstract technical placeholder. */
  image: ProjectImage | null;
  /** Landscape web/dashboard screenshots (16:10 recommended). */
  images: ProjectImage[];
  /** Portrait mobile app screens, shown at their natural ratio. */
  mobileImages: ProjectImage[];
  /** Index into `mobileImages` used as the phone preview on the project card. */
  mobileCoverIndex?: number;
  technologies: string[];
  problem: string | null;
  solution: string | null;
  architecture: string | null;
  keyFeatures: string[];
  challenges: string[];
  results: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  /** Additional live links, e.g. individual role dashboards. */
  liveLinks?: ProjectLink[];
  /** `null` when the current status hasn't been confirmed — hide the status badge. */
  status: ProjectStatus | null;
  featured: boolean;
}
