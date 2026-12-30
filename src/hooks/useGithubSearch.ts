import { useCallback, useEffect, useRef, useState } from "react";
import { fetchUser } from "../fetchMethod/fetchUser";
import type { GithubUser } from "../types";

type SearchResult =
  | { status: "loading"; username: string }
  | { status: "success"; data: GithubUser }
  | { status: "error"; username: string; error: Error };

const defaultUsername = "octocat";

export function useGithubSearch() {
  const [result, setResult] = useState<SearchResult>({
    status: "loading",
    username: defaultUsername,
  });
  const activeRequest = useRef<AbortController | null>(null);

  const loadUser = useCallback((username: string) => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;

    const isActive = () =>
      !controller.signal.aborted && activeRequest.current === controller;

    return fetchUser(username, controller.signal)
      .then(
        (data) => {
          if (!isActive()) return false;
          setResult({ status: "success", data });
          return true;
        },
        (error: unknown) => {
          if (!isActive()) return false;
          setResult({
            status: "error",
            username,
            error: error instanceof Error ? error : new Error("Something went wrong"),
          });
          return true;
        },
      )
      .finally(() => {
        if (activeRequest.current === controller) {
          activeRequest.current = null;
        }
      });
  }, []);

  useEffect(() => {
    void loadUser(defaultUsername);

    return () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
    };
  }, [loadUser]);

  function search(username: string) {
    setResult({ status: "loading", username });
    return loadUser(username);
  }

  return { result, search };
}
