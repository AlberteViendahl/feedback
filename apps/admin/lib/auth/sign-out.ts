/**
 * Logs the admin out: app/auth/signout revokes the session and clears the login cookies. Then a
 * full page load (not a client-side navigation) so the Convex client in the browser forgets the
 * login too. On failure the admin stays where they are and can click again.
 */
export async function signOut() {
  const response = await fetch("/auth/signout", { method: "POST" });
  // A full load on purpose (see above), not router.push.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if (response.ok) window.location.assign("/logged-out");
}
