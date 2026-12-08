# Search discovery and social previews

- Dynamic /sitemap.xml and /llms.txt use the public snapshot and exclude explicitly hidden, archived and unavailable projects. No admin or private project links are added. Static sitemap remains a fallback for static hosting.
- Production project routes return canonical URLs, descriptions and Open Graph/Twitter metadata in the initial HTML. Shared existing preview image is reused. Unknown project URLs return 404 and noindex.
- The Render URL is the canonical origin until a custom domain is verified and deployed. If legal routes from PR #41 are merged, add their public paths to the dynamic sitemap as part of integration.
- llms.txt is a voluntary discovery proposal, not an AI ranking or indexing guarantee.

## Owner verification
1. Open https://search.google.com/search-console/ and add the HTTPS Render URL as a URL-prefix property. Use HTML file verification; commit the exact Google-provided file under public/ and deploy. Do not invent verification values.
2. After Google verifies ownership, submit sitemap.xml in Sitemaps; inspect homepage and request indexing.
3. Open https://www.bing.com/webmasters/ and import the verified Search Console property or use the Bing-provided verification method. Confirm sitemap processing.
4. After deployment check the initial HTML, 404 status, XML, text file, preview image and LinkedIn Post Inspector. Run CI and verify Google/Bing dashboard status. No account actions or deployment have been performed here.
