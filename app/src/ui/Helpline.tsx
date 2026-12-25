/** Opens an independent directory of helplines by country. Nothing from Baseline is passed along. */
export const Helpline = ({ children = 'Find a helpline' }: { children?: string }) =>
  <a className="tb link" href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">{children}</a>;
