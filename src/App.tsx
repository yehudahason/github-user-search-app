import { useEffect, useState } from "react";
import Footer from "./Components/Footer";
import Loading from "./Components/Loading";
import Header from "./Components/Header";
import ErrorMsg from "./Components/ErrorMsg";
import Article from "./Components/Article";
import SearchForm from "./Components/SearchForm";
import { useGithubSearch } from "./hooks/useGithubSearch";

function readTheme() {
  try {
    return localStorage.getItem("theme") === "dark";
  } catch {
    return false;
  }
}

export default function App() {
  const [dark, setDark] = useState(readTheme);
  const { result, search } = useGithubSearch();

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // The theme still works when storage is unavailable.
    }
  }, [dark]);

  const announcement =
    result.status === "loading"
      ? `Loading GitHub profile for ${result.username}.`
      : result.status === "success"
        ? `GitHub profile loaded for ${result.data.name || result.data.login}.`
        : `Search for ${result.username}: ${result.error.message}.`;

  return (
    <>
      <main className="min-h-screen bg-[#f6f8ff] px-5 py-7.5 font-mono text-[#2b3442] dark:bg-neutral-800 sm:px-6 sm:py-10 lg:py-20">
        <div className="mx-auto w-full max-w-4xl">
          <Header dark={dark} onToggleTheme={() => setDark((current) => !current)} />
          <SearchForm onSearch={search} />

          <p role="status" className="sr-only">{announcement}</p>

          <div aria-busy={result.status === "loading"}>
            {result.status === "loading" ? (
              <Loading />
            ) : result.status === "error" ? (
              <ErrorMsg error={result.error} />
            ) : (
              <Article data={result.data} />
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
