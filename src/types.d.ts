export type PageProps = {
  searchParams: Promise<PageSearchParams>;
};

export type PageSearchParams = { [key: string]: string | string[] | undefined };
