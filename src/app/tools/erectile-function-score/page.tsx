import { permanentRedirect } from "next/navigation";

/** Keep bookmarked score links working without a second, indexable tool. */
export default function ScoreRedirect() {
  permanentRedirect("/tools/shim");
}
