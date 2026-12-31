/** "1st" becomes "1st place"; words such as "Winner" stay as they are. */
export const place = (result: string) => (/^\d+(st|nd|rd|th)$/.test(result) ? `${result} place` : result);
