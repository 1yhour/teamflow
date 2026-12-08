import { permanentRedirect } from "next/navigation";

/**
 * FR-05 now opens the shared Create Team dialog on the page that launched it.
 * This route only survives so old bookmarks do not 404.
 */
export default function NewTeamPage() {
  permanentRedirect("/teams");
}
