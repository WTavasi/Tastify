/** ["rice", "beef", "onions"] becomes "rice, beef and onions". */
export const listOf = (names) => new Intl.ListFormat('en-GB').format(names);

/** 65 becomes "1 hour 5 minutes". */
export function duration(total) {
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return [hours && `${hours} ${hours === 1 ? 'hour' : 'hours'}`, rest && `${rest} minutes`]
    .filter(Boolean)
    .join(' ');
}
