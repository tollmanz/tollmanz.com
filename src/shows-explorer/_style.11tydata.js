// _style.njk is only ever pulled in via {% include %}; front matter inside an
// included file is printed as literal text, so its no-output permalink has to
// live here instead.
export default {
  permalink: false,
  eleventyExcludeFromCollections: true,
};
