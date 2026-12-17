export default async function handler(req, res) {
  const { type } = req.query;

  const SHEET_URLS = {
    rooms: process.env.ROOMS_CSV_URL,
    paths: process.env.PATHS_CSV_URL,
    nearme: process.env.NEAR_ME_CSV_URL,
    tour: process.env.TOUR_CSV_URL
  };

  const targetUrl = SHEET_URLS[type];
  if (!targetUrl) {
    return res.status(400).json({ error: 'Invalid or missing sheet type' });
  }

  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      throw new Error(`Google Sheets responded with ${response.status}`);
    }

    const csvText = await response.text();

    // Cache on Vercel's CDN for 5 minutes (s-maxage=300) so your app loads faster
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).send(csvText);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load sheet data' });
  }
}
