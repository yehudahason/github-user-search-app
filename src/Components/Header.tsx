type Props = {
  dark: boolean;
  onToggleTheme: () => void;
};

export default function Header({ dark, onToggleTheme }: Props) {
  return (
    <header className="mb-7.5 flex flex-wrap items-center justify-between gap-2 sm:mb-8.75">
      <h1 className="text-preset-1 font-bold text-[#202a3b] dark:text-white">
        devfinder
      </h1>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
        className="flex min-h-6 cursor-pointer items-center gap-2 bg-transparent text-preset-8 font-bold tracking-[3px] text-[#4d6794] dark:text-white sm:gap-3.5"
      >
        <span>{dark ? "LIGHT" : "DARK"}</span>
        <img
          src={`${import.meta.env.BASE_URL}assets/icon-${dark ? "sun" : "moon"}.svg`}
          alt=""
          width={20}
          height={20}
          className="forced-colors:hidden"
        />
      </button>
    </header>
  );
}
