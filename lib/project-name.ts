/** "owner/repo" to "repo". Outside the client components, so server pages can call it too. */
export const projectName = (repo: string) => repo.split("/").pop() ?? repo;
