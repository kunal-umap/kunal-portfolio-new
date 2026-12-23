import type { ComponentType } from "react";
import type { ZoneId } from "../game/config";
import { About } from "./About";
import { Contact } from "./Contact";
import { Experience } from "./Experience";
import { Projects } from "./Projects";
import { Secret } from "./Secret";
import { Skills } from "./Skills";

/** Which panel content belongs to which landmark. */
export const zoneContent: Record<ZoneId, ComponentType> = {
  about: About,
  experience: Experience,
  projects: Projects,
  skills: Skills,
  contact: Contact,
  secret: Secret,
};
