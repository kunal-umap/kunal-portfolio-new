// Public surface of the API layer. Import from "api", not from the individual files.
export { ApiRequestError, type ApiError } from "./client";
export { sendContactMessage, type ContactPayload } from "./contact";
export {
  createAdminClient,
  type AdminClient,
  type InboxMessage,
  type InboxPage,
  type MessageStatus,
} from "./admin";
