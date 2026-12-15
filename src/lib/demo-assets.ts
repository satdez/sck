/**
 * The demo creator's images used to be hotlinked from YouTube's CDNs, which now refuse to serve them
 * (empty boxes). Copies live in /public/demo. Anything saved before the switch (localStorage drafts,
 * the Solo store, data/pages/*.json) still has the old URLs, so every reader passes its raw JSON through this.
 */
export function localizeDemoAssets(raw: string): string {
  return raw
    .replace(/https:\/\/yt3\.googleusercontent\.com\/QFI5OsUuSRHV-YpwksnVqpqWC19gjU55smnxPzLVU5Y5ohqKIkxq21nV_VfBJhvanYeMBot21A[^"\s]*/g, `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/arun-channel.jpg`)
    .replace(/https:\/\/yt3\.googleusercontent\.com\/LMWJHfAWq4USLdbuHfbJv4r6HtCl7YM6O63sVL3j0xLjyLBaAjc_5KocBtUAiqJjZJqmpVwnnw[^"\s]*/g, `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/work/channel-banner.jpg`)
    .replace(/https:\/\/i\.ytimg\.com\/vi\/([\w-]+)\/[\w]+\.jpg/g, `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/work/yt-$1.jpg`);
}
