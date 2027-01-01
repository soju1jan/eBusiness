// Use the same URL state for page links and the file-based review.
export function syncRoute(url) {
  if (window.reviewRoute14) window.reviewRoute14(url);
  else history.replaceState(history.state, "", url);
}
