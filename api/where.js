// Tells the page which country and city it is opened from. Nothing is saved here.
module.exports = (req, res) => {
  const read = name => {
    try {
      return decodeURIComponent(String(req.headers[name] || '')).slice(0, 60);
    } catch {
      return '';
    }
  };
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).end();
  res.status(200).json({
    country: read('x-vercel-ip-country'),
    region: read('x-vercel-ip-country-region'),
    city: read('x-vercel-ip-city'),
  });
};
