/** Buildesk numeric id used when no project is selected yet. */
export function defaultBuildeskProjectId(): string {
  return process.env.NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID ?? '704';
}
