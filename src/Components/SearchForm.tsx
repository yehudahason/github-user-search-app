import { useRef, useState } from "react";
import type { FormEvent } from "react";

type Props = {
  onSearch: (username: string) => Promise<boolean>;
};

export default function SearchForm({ onSearch }: Props) {
  const [username, setUsername] = useState("");
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = username.replace(/\s/g, "");

    if (!value) {
      setInvalid(true);
      inputRef.current?.focus();
      return;
    }

    setInvalid(false);
    const completed = await onSearch(value);
    // Do not erase text typed while the request was pending.
    if (completed) {
      setUsername((current) => current === username ? "" : current);
    }
  }

  return (
    <form
      onSubmit={handleSearch}
      role="search"
      aria-label="GitHub User Search"
      className="mb-6.25 sm:mb-12.5"
    >
      <div className="flex min-h-17.5 items-center justify-between rounded-[15px] border border-[#8491a3] bg-white p-1.75 shadow-sm transition-[border-color] focus-within:border-[#0068df] dark:border-[#8491a3] dark:bg-neutral-900 dark:focus-within:border-blue-300 sm:min-h-22 sm:rounded-[20px] sm:p-2.5">
        <div className="flex min-w-0 flex-1 items-center">
          <span
            aria-hidden="true"
            className="mx-2.5 shrink-0 -rotate-20 font-sans text-3xl leading-none text-[#087cff] sm:mx-6 sm:text-4xl"
          >
            ⌕
          </span>

          <label htmlFor="github-search" className="sr-only">
            Search GitHub username
          </label>
          <input
            ref={inputRef}
            id="github-search"
            type="search"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Search GitHub username..."
            value={username}
            aria-required="true"
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? "search-error" : undefined}
            onChange={(event) => {
              setUsername(event.target.value);
              setInvalid(false);
            }}
            className="w-full min-w-0 border-0 bg-transparent text-[13px] text-neutral-700 placeholder:text-gray-600 dark:text-white dark:placeholder:text-gray-300 sm:text-lg"
          />
        </div>

        <button
          type="submit"
          className="h-14 shrink-0 cursor-pointer rounded-xl bg-[#066fdc] px-4 text-preset-5 text-white transition hover:bg-[#005cc9] sm:h-15 sm:rounded-[15px] sm:px-7.5 sm:text-lg"
        >
          Search
        </button>
      </div>
      {invalid && (
        <p id="search-error" role="alert" className="mt-2 text-sm text-[#a81e24] dark:text-[#ffadad]">
          Enter a GitHub username.
        </p>
      )}
    </form>
  );
}
