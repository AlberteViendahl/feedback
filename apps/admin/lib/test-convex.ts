import { getFunctionName, type FunctionReference } from "convex/server";
import { vi, type Mock } from "vitest";
import {
  fixtureAdmin,
  fixtureCategories,
  fixturePlatforms,
  fixtureTickets,
  fixtureWorkspace,
} from "./inbox/test-fixtures";

// A stand-in for the Convex backend in tests. vitest.setup.ts swaps useQuery and useMutation from
// convex/react for the two below, so components run without a connection: every query answers
// with test fixtures, and every mutation is a spy a test can check. Reset after each test.

/** What each query returns, by function name ("tickets:getAll"). A missing name means loading. */
function defaultResults(): Record<string, unknown> {
  return {
    "tickets:getAll": fixtureTickets,
    "platforms:getAll": fixturePlatforms,
    "categories:getAll": fixtureCategories,
    "adminUsers:getCurrent": fixtureAdmin,
    "workspaces:getCurrent": fixtureWorkspace,
  };
}

let results = defaultResults();
const mutations = new Map<string, Mock>();

/** Makes a query answer with something else in this test, e.g. `undefined` to show loading. */
export function setQueryResult(name: string, value: unknown) {
  results[name] = value;
}

/** The spy behind a mutation, e.g. `getMutation("tickets:markRead")`, to check how it was called. */
export function getMutation(name: string): Mock {
  let mutation = mutations.get(name);
  if (!mutation) {
    mutation = vi.fn(async () => null);
    mutations.set(name, mutation);
  }
  return mutation;
}

export function resetConvexMock() {
  results = defaultResults();
  mutations.clear();
}

export const convexReactMock = {
  useQuery: (query: FunctionReference<"query">) => results[getFunctionName(query)],
  useMutation: (mutation: FunctionReference<"mutation">) => getMutation(getFunctionName(mutation)),
};
