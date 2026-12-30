import type { GithubUser } from "../types";
import { formatDate } from "../utils/formatDate";
import { getGithubUrl, getWebsiteUrl } from "../utils/profileLinks";

type ProfileDetail = {
  label: string;
  icon: string;
  value: string | null;
  href?: string;
};

function ProfileDetails({ data }: { data: GithubUser }) {
  const details: ProfileDetail[] = [
    { label: "Location", icon: "location", value: data.location },
    { label: "Twitter", icon: "twitter", value: data.twitter_username },
    { label: "Personal website", icon: "website", value: data.blog, href: getWebsiteUrl(data.blog) },
    {
      label: "Company",
      icon: "company",
      value: data.company,
      href: data.company ? getGithubUrl(data.company) : undefined,
    },
  ];

  return (
    <ul role="list" className="grid list-none grid-cols-1 gap-y-4.5 p-0 text-preset-6 sm:grid-cols-2 sm:gap-x-8.75 sm:gap-y-5">
      {details.map(({ label, icon, value, href }) => (
        <li key={icon} className="flex min-w-0 items-center gap-3.75 text-[13px] sm:text-[15px]">
          <img
            src={`${import.meta.env.BASE_URL}assets/icon-${icon}.svg`}
            alt=""
            className="profile-icon shrink-0 forced-colors:hidden"
          />
          <div className="min-w-0 wrap-anywhere">
            <span className="sr-only forced-colors:not-sr-only">{label}: </span>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label}: ${value} (opens in a new tab)`}
                className="text-gray-700 underline-offset-2 underline dark:text-neutral-100"
              >
                {value}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <span className={value ? "text-gray-700 dark:text-gray-100" : "text-[#60779e] dark:text-neutral-200"}>
                {value || "Not Available"}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ProfileStats({ data }: { data: GithubUser }) {
  const stats = [
    { label: "Repos", value: data.public_repos },
    { label: "Followers", value: data.followers },
    { label: "Following", value: data.following },
  ];

  return (
    <dl className="mb-6.25 grid grid-cols-1 gap-4 rounded-[13px] bg-gray-100 px-10 py-5 dark:bg-neutral-800 sm:mb-7.5 sm:grid-cols-3 sm:py-5.5">
      {stats.map(({ label, value }) => (
        <div key={label} className="flex min-w-0 flex-col gap-2">
          <dt className="text-left text-preset-7 text-neutral-700 dark:text-neutral-100 sm:text-sm">
            {label}
          </dt>
          <dd className="m-0 wrap-anywhere text-left text-xl font-bold leading-none text-[#293344] dark:text-white sm:text-preset-2">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function Article({ data }: { data: GithubUser }) {
  const displayName = data.name || data.login;
  const joinedDate = formatDate(data.created_at);

  return (
    <article
      aria-labelledby="profile-name"
      className="rounded-[15px] border border-gray-300 bg-white px-6.25 py-7.5 shadow-sm dark:border-gray-600 dark:bg-neutral-900 sm:rounded-[20px] sm:px-8.75 sm:py-11.25 lg:px-12.5 lg:pb-12.5"
    >
      <div className="block gap-10 sm:flex sm:gap-6.25 lg:gap-10">
        <img
          src={data.avatar_url}
          alt=""
          className="mb-5 h-20 w-20 shrink-0 rounded-full object-cover sm:mb-0 sm:h-30 sm:w-30"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col items-start justify-between gap-1.25 sm:flex-row sm:gap-5">
            <div className="min-w-0 wrap-anywhere">
              <h2 id="profile-name" className="m-0 mb-1 text-preset-1 font-bold leading-tight text-[#2b3442] dark:text-white sm:text-[30px]">
                {displayName}
              </h2>
              <a
                href={getGithubUrl(data.login)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-preset-4 text-[#0068df] no-underline hover:underline dark:text-blue-300 sm:text-base"
              >
                @{data.login}
                <span className="sr-only"> on GitHub (opens in a new tab)</span>
              </a>
            </div>

            {joinedDate && (
              <time
                dateTime={data.created_at}
                className="text-preset-6 text-xs text-neutral-700 dark:text-neutral-200 sm:shrink-0 sm:pt-1.5 sm:text-[1rem]"
              >
                Joined {joinedDate}
              </time>
            )}
          </div>

          <p className={`my-6.25 wrap-anywhere text-[13px] text-neutral-700 sm:my-9 sm:mb-7.5 sm:text-preset-4 ${data.bio ? "dark:text-neutral-100" : "dark:text-neutral-200"}`}>
            {data.bio || "This profile has no bio"}
          </p>

          <ProfileStats data={data} />
          <ProfileDetails data={data} />
        </div>
      </div>
    </article>
  );
}
